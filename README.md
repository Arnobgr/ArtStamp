# ArtStamp Webapp

A privacy-focused, open-source tool designed to help digital artists, especially AI creators, protect their work. This application provides blockchain-backed proof of ownership and visible watermarking without ever storing your files.
The app was coded with the help of Gemini 3 Pro.

## Why This Exists

AI art creators often lack traditional "proof of creation" files (like .psd layers or sketches). This makes them vulnerable to theft and makes copyright disputes difficult. This tool solves that by:
1.  **Timestamping** your image on the Bitcoin blockchain via OpenTimestamps.
2.  **Watermarking** your image to deter casual theft.
3.  **Generating a Proof Kit** that can be used for DMCA takedowns.

**Crucially, this service is stateless.** We do not store your images. All processing happens in memory, and the data is discarded immediately after your request is complete.

## Key Features

-   **Blockchain Timestamping:** Anchors your image's unique hash to the Bitcoin blockchain using OpenTimestamps. This provides immutable proof that you possessed the file at a specific time.
-   **Stateless & Private:** No database, no file storage. Your art never leaves the processing memory.
-   **Visible Watermarking:** Optionally add custom text watermarks with adjustable position and opacity.
-   **Quality Preservation:** Watermarking uses high-fidelity settings to ensure your art isn't degraded.
-   **Reverse Image Search Check:** Automatically checks if your image already exists online (via Google Cloud Vision) to discourage timestamping stolen work. *Note: This feature is disabled on the official deployment due to API costs, but is fully functional for self-hosted instances with a valid Google Cloud API key.*
-   **Proof Kit Generation:** Downloads a ZIP file containing the blockchain proof (`.ots`), a verification text file, and a README.

## Architecture

-   **Frontend:** React (Vite), TypeScript, Tailwind CSS, ShadCN UI. Hosted on Cloudflare Pages.
-   **Backend:** Python (FastAPI), Pillow (Image Processing), OpenTimestamps Client. Hosted on a VPS (Hetzner).
-   **Infrastructure:** Docker & Nginx.

```mermaid
flowchart TB
    subgraph Users["👤 Users"]
        Browser["Web Browser"]
    end

    subgraph Cloudflare["☁️ Cloudflare Pages"]
        Frontend["Frontend SPA<br/>━━━━━━━━━━<br/>React + TypeScript<br/>Vite + Tailwind<br/>ShadCN UI"]
    end

    subgraph Hetzner["🖥️ Hetzner VPS"]
        subgraph Docker["Docker Container"]
            Backend["FastAPI Backend<br/>━━━━━━━━━━<br/>Python 3.10+<br/>Pillow<br/>OpenTimestamps Client<br/>SlowAPI (rate limiting)"]
        end
    end

    subgraph External["🌐 External Services"]
        OTS["OpenTimestamps<br/>Calendar Server<br/>━━━━━━━━━━<br/>a.pool.opentimestamps.org"]
        Vision["Google Cloud<br/>Vision API<br/>━━━━━━━━━━<br/>Web Detection<br/>(optional)"]
        Bitcoin["Bitcoin<br/>Blockchain<br/>━━━━━━━━━━<br/>Immutable anchor"]
    end

    Browser <-->|"HTTPS"| Frontend
    Frontend <-->|"REST API<br/>CORS enabled"| Backend
    Backend -->|"Submit hash"| OTS
    Backend -.->|"Reverse image<br/>search (optional)"| Vision
    OTS -->|"Anchor timestamp"| Bitcoin

    style Frontend fill:#61dafb,color:#000
    style Backend fill:#009688,color:#fff
    style OTS fill:#f7931a,color:#000
    style Bitcoin fill:#f7931a,color:#000
    style Vision fill:#4285f4,color:#fff

```

## Getting Started

### Prerequisites

-   Node.js (v18+)
-   Python (v3.10+)
-   Docker & Docker Compose (optional, for containerized running)

### Local Development

#### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
The backend will run at `http://localhost:8000`.

#### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
The frontend will run at `http://localhost:5173`.

## Configuration

Create `.env` files in the respective directories.

**Backend (`backend/.env`):**
```env
ALLOWED_ORIGINS=http://localhost:5173
CLOUD_VISION_API_KEY=your_google_cloud_key  # Optional, for reverse search
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:8000
```

## Usage

1.  Open the web interface.
2.  Drag and drop your image (JPG or PNG, max 10MB).
3.  Fill in your artist details.
4.  (Optional) Enable and configure the visible watermark.
5.  Click "Generate Proof of Ownership".
6.  Download your protected image and the **Proof Kit**.

**Verification:** You can verify the `.ots` file anytime at [opentimestamps.org](https://opentimestamps.org). Note that it may take a few hours for the timestamp to be confirmed on the Bitcoin blockchain.

## Deployment

The project is ready for Docker deployment.

1.  Update `backend/.env` with production values.
2.  Run with Docker Compose:
    ```bash
    docker compose up -d --build
    ```

## Legal Disclaimer

**This tool is for original creators only.** Timestamping work you do not own constitutes fraud and perjury.

While this tool provides strong evidence of possession at a specific time, it does not replace formal copyright registration. The "Proof Kit" is designed to assist in DMCA takedowns and ownership disputes but is not a legal guarantee of copyright ownership.

## Contributing

We welcome contributions! Please feel free to submit a Pull Request.
1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## License

Distributed under the Apache License 2.0. See `LICENSE` for more information.

