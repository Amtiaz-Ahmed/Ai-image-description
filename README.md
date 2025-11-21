# Image Analysis API

An Express.js-based API that leverages Google's Gemini 2.0 Flash model to analyze uploaded images and provide comprehensive, structured descriptions.

## Features

- **Image Analysis**: Upload an image to receive a detailed description.
- **Structured Output**: Returns analysis in a JSON format covering:
  - Brief description
  - Content details
  - Setting/Environment
  - Color palette
  - Mood/Emotion
  - Psychological effects
  - Visual style
  - Lighting
  - Composition
  - Suggested use cases
- **Health Check**: Simple endpoint to verify API status.

## Prerequisites

- Node.js (v14 or higher recommended)
- npm
- A Google Gemini API Key

## Installation

1.  **Clone the repository** (if applicable) or navigate to the project directory.

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in the root directory and add your Gemini API key:
    ```env
    GEMINI_API_KEY=your_api_key_here
    PORT=3000 # Optional, defaults to 3000
    ```

## Usage

### Start the Server

```bash
node index.js
```
The server will start on `http://localhost:3000`.

### API Endpoints

#### 1. Analyze Image

*   **URL**: `/api/analyze-image`
*   **Method**: `POST`
*   **Body**: `multipart/form-data`
    *   `image`: The image file to analyze (required).

**Example Request (cURL):**

```bash
curl -X POST -F "image=@/path/to/your/image.jpg" http://localhost:3000/api/analyze-image
```

**Example Response:**

```json
{
  "success": true,
  "analysis": {
    "brief_description": "A calm beach at sunset.",
    "content_details": "Waves gently lapping the shore, orange sky...",
    "setting": "Beach, ocean, sunset",
    "colors_palette": "Orange, Blue, Yellow",
    "mood_emotion": "Peaceful, Serene",
    ...
  },
  "metadata": {
    "filename": "image.jpg",
    "size": 12345,
    "uploadedAt": "2023-10-27T10:00:00.000Z"
  }
}
```

#### 2. Health Check

*   **URL**: `/api/health`
*   **Method**: `GET`

**Response:**

```json
{
  "status": "API is running"
}
```

## Project Structure

- `index.js`: Main application entry point.
- `.env`: Environment configuration.
- `uploads/`: Temporary storage for uploaded images.
