# SPDX-License-Identifier: Apache-2.0

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from PIL import Image
import io
import base64
from utils import calculate_hash, create_timestamp_proof, check_image_exists_online, add_watermark, generate_proof_kit
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

import logging
import sys
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# Initialize limiter
limiter = Limiter(key_func=get_remote_address)

app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_TYPES = ["image/jpeg", "image/png"]
CHUNK_SIZE = 1024 * 1024  # 1MB

# Security: Prevent decompression bombs
Image.MAX_IMAGE_PIXELS = 100_000_000

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "image-protection-api"}

@app.post("/api/process-image")
@limiter.limit("6/minute")
async def process_image(
    request: Request,
    file: UploadFile = File(...),
    watermark_text: Optional[str] = Form(None),
    watermark_enabled: bool = Form(False),
    watermark_position: str = Form("bottom-right"),
    watermark_opacity: int = Form(50),
    artist_name: str = Form(...),
    website: Optional[str] = Form(None),
    creator_confirmation: bool = Form(...)
):
    try:
        logger.info(f"Processing image for artist: {artist_name}")

        if not creator_confirmation:
            logger.warning("Creator confirmation missing")
            raise HTTPException(status_code=400, detail="Creator confirmation is required.")

        # Chunked file reading with size limit
        contents = bytearray()
        size = 0
        while True:
            chunk = await file.read(CHUNK_SIZE)
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_FILE_SIZE:
                logger.warning(f"File size exceeded limit: {size} bytes")
                raise HTTPException(status_code=413, detail="File size exceeds the 10MB limit.")
            contents.extend(chunk)
            
        contents = bytes(contents)


        if file.content_type not in ALLOWED_TYPES:
            logger.warning(f"Invalid content type: {file.content_type}")
            raise HTTPException(status_code=415, detail="Unsupported file type. Only JPG and PNG are allowed.")


        try:
            image = Image.open(io.BytesIO(contents))
            image.verify()
        except Exception as e:
            logger.warning(f"Image verification failed: {str(e)}")
            raise HTTPException(status_code=400, detail="Invalid or corrupted image file.")

        reverse_search_result = await check_image_exists_online(contents)
        reverse_search_warning = reverse_search_result.get("found", False)
        if reverse_search_warning:
            logger.info("Reverse image search found match")

        original_hash = calculate_hash(contents)
        logger.info(f"Calculated hash: {original_hash}")

        try:
            ots_bytes, timestamp_date = create_timestamp_proof(original_hash)
            logger.info("Timestamp created successfully")
        except Exception as e:
            logger.error(f"Timestamping failed: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail="Timestamping failed. Please try again later.")

        final_image_bytes = contents
        if watermark_enabled and watermark_text:
            final_image_bytes = add_watermark(
                contents, 
                watermark_text, 
                watermark_position, 
                watermark_opacity
            )

        try:
            proof_kit_bytes = generate_proof_kit(
                original_hash=original_hash,
                timestamp_date=timestamp_date,
                ots_bytes=ots_bytes,
                artist_name=artist_name,
                website=website
            )
            logger.info("Proof kit generated successfully")
        except Exception as e:
            logger.error(f"Proof kit generation failed: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail="Proof kit generation failed. Please try again later.")

        logger.info("Request processed successfully")
        return {
            "image_base64": base64.b64encode(final_image_bytes).decode('utf-8'),
            "original_hash": original_hash,
            "timestamp_date": timestamp_date,
            "proof_kit_zip": base64.b64encode(proof_kit_bytes).decode('utf-8'),
            "reverse_search_warning": reverse_search_warning
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error occurred.")
