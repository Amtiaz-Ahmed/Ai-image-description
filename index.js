import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config()

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ dest: 'uploads/' });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Analyze image and generate description
app.post('/api/analyze-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY environment variable not set' });
    }

    const imagePath = req.file.path;
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/jpeg';

    // Call Google Gemini API with vision capabilities
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Image,
                },
              },
              {
                text: `Analyze this image and provide a comprehensive description in JSON format with the following fields:
              
1. "brief_description": A concise 1-2 sentence summary of what the image depicts
2. "content_details": Detailed description of the main subjects, objects, and elements in the image
3. "setting": The environment, location, or background context
4. "colors_palette": The dominant colors and their distribution
5. "mood_emotion": The emotional tone or mood the image conveys
6. "psychological_effects": How the image might psychologically affect the viewer (e.g., calming, energetic, unsettling)
7. "visual_style": The photographic or artistic style (e.g., portrait, landscape, abstract, candid, professional)
8. "lighting": Description of lighting conditions and their effect
9. "composition": Key compositional elements (rule of thirds, symmetry, depth, etc.)
10. "suggested_use_cases": Potential uses for this image (e.g., marketing, storytelling, decoration)

Provide the response as valid JSON only, with no additional text.`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Gemini API error');
    }

    console.log('Gemini API response data:', data);

    // Extract the text response
    let analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    if (!analysisText) {
      throw new Error('No response from Gemini API');
    }

    // Remove markdown code blocks if present
    analysisText = analysisText.replace(/```json\n?|\n?```/g, '').trim();

    // Parse JSON response
    const analysis = JSON.parse(analysisText);

    // Clean up uploaded file
    fs.unlinkSync(imagePath);

    res.json({
      success: true,
      analysis,
      metadata: {
        filename: req.file.originalname,
        size: req.file.size,
        uploadedAt: new Date(),
      },
    });
  } catch (error) {
    // Clean up file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        // File may already be deleted
      }
    }

    console.error('Error analyzing image:', error);
    res.status(500).json({
      error: 'Failed to analyze image',
      details: error.message,
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'API is running' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Image Analysis API running on  http://localhost:${PORT}`);
  console.log(`POST http://localhost:${PORT}/api/analyze-image to analyze an image`);
});