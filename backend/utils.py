# SPDX-License-Identifier: Apache-2.0

import hashlib
import binascii
from datetime import datetime
import io
import os
import certifi
import zipfile

os.environ['SSL_CERT_FILE'] = certifi.where()

from opentimestamps.core.op import OpSHA256
from opentimestamps.core.timestamp import DetachedTimestampFile, Timestamp
from opentimestamps.calendar import RemoteCalendar
from opentimestamps.core.serialize import BytesSerializationContext
import base64
import httpx
import json
from dotenv import load_dotenv
from PIL import Image, ImageDraw, ImageFont

dotenv_path = os.path.join(os.path.dirname(__file__), '.env.local')
load_dotenv(dotenv_path)

def calculate_hash(file_bytes: bytes) -> str:
    """Calculates the SHA256 hash of the given bytes."""
    sha256_hash = hashlib.sha256()
    sha256_hash.update(file_bytes)
    return sha256_hash.hexdigest()

def create_timestamp_proof(file_hash: str):
    """
    Creates an OpenTimestamps proof for the given SHA256 hash.
    Returns a tuple (ots_bytes, timestamp_date).
    """
    try:
        file_hash_bytes = binascii.unhexlify(file_hash)
    except binascii.Error:
         raise ValueError("Invalid hash format")

    # Using a.pool.opentimestamps.org which is a standard aggregator
    calendar = RemoteCalendar('https://a.pool.opentimestamps.org')

    try:
        timestamp = calendar.submit(file_hash_bytes)
    except Exception as e:
        print(f"Error submitting to calendar: {e}")
        raise e
        
    detached_file = DetachedTimestampFile(OpSHA256(), timestamp)
    
    ctx = BytesSerializationContext()
    detached_file.serialize(ctx)
    ots_bytes = ctx.getbytes()
    
    return ots_bytes, datetime.now().isoformat()

async def check_image_exists_online(image_bytes: bytes) -> dict:
    """
    Checks if the image exists online using Google Cloud Vision API Web Detection.
    Returns a dict with 'found' (bool) and 'error' (str, optional).
    """
    api_key = os.getenv("CLOUD_VISION_API_KEY")
    
    if not api_key:
        print("Warning: CLOUD_VISION_API_KEY not found. Skipping reverse image search.")
        return {"found": False, "skipped": True}

    try:
        # Encode image to base64
        encoded_image = base64.b64encode(image_bytes).decode('utf-8')
        
        url = f"https://vision.googleapis.com/v1/images:annotate?key={api_key}"
        
        payload = {
            "requests": [
                {
                    "image": {
                        "content": encoded_image
                    },
                    "features": [
                        {
                            "type": "WEB_DETECTION",
                            "maxResults": 10
                        }
                    ]
                }
            ]
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=10.0)
            
            if response.status_code != 200:
                print(f"Google Vision API Error: {response.status_code} - {response.text}")
                return {"found": False, "error": f"API Error: {response.status_code}"}
                
            data = response.json()
            
            if "responses" in data and len(data["responses"]) > 0:
                web_detection = data["responses"][0].get("webDetection", {})
                
                full_matches = web_detection.get("fullMatchingImages", [])
                partial_matches = web_detection.get("partialMatchingImages", [])
                pages_with_matches = web_detection.get("pagesWithMatchingImages", [])
                
                if full_matches or partial_matches or pages_with_matches:
                    print(f"Image found online: {len(full_matches)} full, {len(partial_matches)} partial, {len(pages_with_matches)} pages.")
                    return {"found": True}
            
            return {"found": False}
            
    except Exception as e:
        print(f"Error checking image online: {e}")
        return {"found": False, "error": str(e)}

def add_watermark(image_bytes: bytes, text: str, position: str, opacity: int) -> bytes:
    """
    Adds a visible watermark to the image.
    position: 'bottom-right', 'bottom-left', 'top-right', 'top-left', 'center'
    opacity: 0-100
    """
    if not text:
        return image_bytes

    try:
        original = Image.open(io.BytesIO(image_bytes))
        original_format = original.format
        
        base_image = original.convert("RGBA")
        
        txt_layer = Image.new("RGBA", base_image.size, (255, 255, 255, 0))
        draw = ImageDraw.Draw(txt_layer)
        
        # Calculate font size relative to image height (e.g. 3%)
        # Ensure minimum size of 20px
        font_size = max(20, int(base_image.height * 0.03))
        
        font = None
        font_candidates = ["Arial.ttf", "arial.ttf", "DejaVuSans.ttf", "Verdana.ttf"]
        
        for font_name in font_candidates:
            try:
                font = ImageFont.truetype(font_name, font_size)
                break
            except IOError:
                continue
                
        if font is None:
            try:
                font = ImageFont.load_default()
            except Exception:
                pass

        if font:
            left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
            text_width = right - left
            text_height = bottom - top
        else:
            return image_bytes
            
        margin_x = int(base_image.width * 0.03)
        margin_y = int(base_image.height * 0.03)
        
        if position == "bottom-right":
            x = base_image.width - text_width - margin_x
            y = base_image.height - text_height - margin_y
        elif position == "bottom-left":
            x = margin_x
            y = base_image.height - text_height - margin_y
        elif position == "top-right":
            x = base_image.width - text_width - margin_x
            y = margin_y
        elif position == "top-left":
            x = margin_x
            y = margin_y
        elif position == "center":
            x = (base_image.width - text_width) // 2
            y = (base_image.height - text_height) // 2
        else:
            x = base_image.width - text_width - margin_x
            y = base_image.height - text_height - margin_y
            
        # Opacity 0-100 -> Alpha 0-255
        alpha = int((opacity / 100.0) * 255)
        
        draw.text((x, y), text, font=font, fill=(255, 255, 255, alpha))
        
        watermarked = Image.alpha_composite(base_image, txt_layer)
        
        output = io.BytesIO()
        
        if original_format == "JPEG":
            final_image = watermarked.convert("RGB")
            final_image.save(output, format="JPEG", quality=95, subsampling=0, optimize=True)
        elif original_format == "PNG":
            final_image = watermarked
            final_image.save(output, format="PNG", optimize=True, compress_level=6)
        else:
            final_image = watermarked.convert("RGB")
            final_image.save(output, format=original_format or "JPEG")
            
        return output.getvalue()
        
    except Exception as e:
        print(f"Error adding watermark: {e}")
        return image_bytes

def generate_proof_kit(
    original_hash: str,
    timestamp_date: str,
    ots_bytes: bytes,
    artist_name: str,
    website: str = None
) -> bytes:
    """
    Generates a proof kit zip file containing:
    1. proof.txt: Hash, timestamp date, artist info
    2. proof.ots: The OpenTimestamps binary proof file
    3. README.txt: Instructions
    4. DMCA_Template.txt: Pre-filled DMCA takedown notice
    """
    
    website_str = website if website else "Not provided"
    proof_text = f"""PROOF OF EXISTENCE DOCUMENT

Artist Information
------------------
Artist Name: {artist_name}
Website: {website_str}

Image Identification
--------------------
SHA256 Hash: {original_hash}
Timestamp Date: {timestamp_date}

This document is a formal record of Proof of Existence.

It certifies that the image with the above SHA256 hash was in the possession of the artist on the specified date, anchored to the Bitcoin blockchain via OpenTimestamps.
"""

    readme_text = """HOW TO USE YOUR PROOF KIT
=========================

You now possess a "Digital Notarization" for your image.

1. WHAT IS THIS?
   - 'proof.ots': A cryptographic token anchoring your image to the Bitcoin blockchain.
   - 'proof.txt': A human-readable record of your timestamp.
   - 'DMCA_Template.txt': A pre-written legal notice to send to thieves.

2. WHEN TO USE IT
   If you see your art stolen on Twitter/Instagram/etc:
   - Don't panic. You can prove you had this file at the timestamp date.
   - The thief cannot prove they had it earlier than you.

3. HOW TO VERIFY
   - Go to: https://opentimestamps.org
   - Drag your ORIGINAL image file (not the watermarked one) onto the page.
   - The site will confirm: "This file existed on or before [DATE]."

4. KEEP THIS ZIP SAFE
   We do NOT store your files. If you lose this kit or the original image, 
   the proof is broken. Email this zip to yourself immediately.
"""

    current_date = datetime.now().strftime("%Y-%m-%d")
    dmca_text = f"""DMCA TAKEDOWN NOTICE TEMPLATE
=============================

INSTRUCTIONS: 
1. Copy the text below.
2. Replace [BRACKETED TEXT] with your details.
3. Send this to the "Copyright Agent" or "Support" of the website hosting the stolen content.

-----------------------------------------------------------------------

SUBJECT: DMCA Takedown Notice - Unauthorized Use of Copyrighted Material

To whom it may concern,

I am the creator and copyright holder of the digital artwork titled "[INSERT IMAGE TITLE]".

It has come to my attention that my work is being used without my permission on your platform. I request the immediate removal of the infringing material identified below.

1. IDENTIFICATION OF ORIGINAL WORK:
   - Title: [INSERT IMAGE TITLE]
   - Original URL (if applicable): [LINK TO YOUR PORTFOLIO/POST]
   - Proof of Existence: I hold a cryptographic timestamp anchored to the Bitcoin blockchain proving my possession of this work as of {timestamp_date}.
   - SHA256 Hash of Original Work: {original_hash}

2. IDENTIFICATION OF INFRINGING MATERIAL:
   - Location (URL): [INSERT URL OF STOLEN IMAGE]
   - Description: [e.g., "The image in the tweet posted by user X"]

3. CONTACT INFORMATION:
   - Name: {artist_name}
   - Email: [YOUR EMAIL]

4. STATEMENTS:
   - I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.
   - The information in this notification is accurate, and under penalty of perjury, I am authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.

Signed,
{artist_name}
{current_date}
"""

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        zip_file.writestr('proof.txt', proof_text)
        zip_file.writestr('proof.ots', ots_bytes)
        zip_file.writestr('README.txt', readme_text)
        zip_file.writestr('DMCA_Template.txt', dmca_text)
    
    return zip_buffer.getvalue()
