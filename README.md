
# Portfolio Architect AI

Portfolio Architect AI is a powerful and intuitive tool that instantly crafts a stunning, modern, and fully-responsive portfolio website from your resume. Simply upload your resume, let our AI parse the details, customize the look and feel with various themes and fonts, and download your personal website as a single HTML file, ready to be hosted anywhere.

## ✨ Features

- **📄 Resume Upload:** Supports popular resume formats, including PDF and DOCX.
- **🤖 AI-Powered Parsing:** Leverages the Google Gemini API to intelligently extract key information from your resume, such as your name, title, professional summary, skills, work experience, and projects.
- **🎨 Live Preview & Customization:**
    - Instantly preview your generated portfolio in a clean, interactive interface.
    - Choose from a selection of beautiful, professionally-designed color themes (including both light and dark modes).
    - Select from modern, elegant, and tech-focused fonts to match your personal brand.
- **📱 Fully Responsive Design:** The generated portfolio looks fantastic on all devices, from desktops to smartphones.
- **🚀 One-Click Download:** Get a single, self-contained `portfolio.html` file. No complex dependencies or build steps required.
- **💖 Modern UI/UX:** Enjoy a seamless and fun user experience with smooth scrolling, subtle animations, and engaging hover effects.

## 🛠️ How It Works

The application follows a simple, three-step process to create your website:

1.  **Start with Your Resume:** You upload your resume file. The file is converted to a Base64 string directly in the browser for processing.
2.  **Create My Portfolio:** The application sends the file data to the Google Gemini API with a specific prompt and a JSON schema. The AI analyzes the resume and returns structured data (JSON) containing all your portfolio information.
3.  **Make It Yours & Go Live!:**
    - The extracted data is used to render a live preview of your portfolio website.
    - You can customize the theme and font, and the preview updates in real-time.
    - Once you're happy with the result, you can "Launch My Site!" which generates a complete, single-page HTML file with all your data and styles embedded.

## 📁 Project Structure

The project is organized into a clean and maintainable structure:

```
.
├── 📄 index.html           # Main HTML file, loads Tailwind CSS, fonts, and the React app.
├── 📄 index.tsx             # Entry point for the React application.
├── 📄 App.tsx               # The main application component, handling state and UI logic.
├── 📁 components/
│   └── 📄 PortfolioPreview.tsx # Renders the live preview of the generated portfolio.
├── 📁 lib/
│   ├── 📄 portfolioTemplate.ts # Contains the logic to generate the final portfolio HTML string.
│   └── 📄 utils.ts           # Utility functions (e.g., file-to-Base64 conversion).
├── 📁 services/
│   └── 📄 geminiService.ts   # Handles all communication with the Google Gemini API.
└── 📄 types.ts               # TypeScript type definitions for the application data.
```

## 🚀 Deployment

The final output of this application is a single `portfolio.html` file. This makes deployment incredibly simple and cost-effective.

1.  Use the application to generate and download your `portfolio.html` file.
2.  Host the file on any static hosting provider. Here are some excellent free options:
    - **GitHub Pages:** Create a public repository, upload your `portfolio.html` (you might need to rename it to `index.html`), and enable GitHub Pages in the repository settings.
    - **Netlify:** Simply drag and drop your `portfolio.html` file onto the Netlify dashboard.
    - **Vercel:** Connect a Git repository or upload the file directly to deploy.
    - **Firebase Hosting:** Use the Firebase CLI to deploy your file with a few simple commands.

That's it! Your personal portfolio website is now live.

## 💻 Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **AI Backend:** Google Gemini API (`@google/genai`)
- **Environment:** No local build step is required. The application runs entirely in the browser using ES modules and CDN-hosted dependencies for simplicity and portability.

## 🔌 Integrating Portfolio Architect AI into Your Website

While this application is designed as a standalone tool, its components are modular and can be integrated into a larger website. The recommended approach is to use a backend to proxy requests to the Gemini API, as this protects your API key from being exposed in the frontend code.

Here’s a guide on how to achieve this using a **FastAPI backend** while keeping the existing React frontend.

### Architecture Overview

1.  **React Frontend:** The user interacts with the existing UI, uploads a resume, and triggers the portfolio generation.
2.  **FastAPI Backend:** Acts as a secure intermediary. It receives the resume data from the frontend, calls the Google Gemini API with a secret API key, and returns the parsed data to the frontend.
3.  **Google Gemini API:** The AI service that does the heavy lifting of parsing the resume.

### Step 1: Create a FastAPI Backend Proxy

Your FastAPI backend will have a single endpoint that takes the resume data and forwards it to the Gemini API.

**Installation:**
```bash
pip install fastapi "uvicorn[standard]" google-generativeai python-dotenv
```

**Create a file `main.py`:**
```python
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables (for API_KEY)
load_dotenv()

# Configure the Gemini API
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("GEMINI_API_KEY environment variable not set.")
genai.configure(api_key=api_key)

# Initialize FastAPI app
app = FastAPI()

# Pydantic model for the request body
class ResumeRequest(BaseModel):
    base64Data: str
    mimeType: str

# Define the proxy endpoint
@app.post("/api/generate-portfolio")
async def generate_portfolio(request: ResumeRequest):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        # The prompt should be the same as in the original geminiService.ts
        prompt = "You are an expert resume parser..." # (Add your full prompt here)
        
        response = model.generate_content([
            prompt,
            {"inline_data": {"data": request.base64Data, "mime_type": request.mimeType}}
        ])
        
        # NOTE: You may need to adjust response handling based on the exact structure
        # returned by the Python SDK to match the JSON schema.
        # This example assumes the text part contains the JSON string.
        return response.text
        
    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse resume with AI.")

# To run the server: uvicorn main:app --reload
```

### Step 2: Modify the Frontend Service

Now, update your `services/geminiService.ts` to call your new FastAPI endpoint instead of the Gemini API directly.

```typescript
// services/geminiService.ts

import { PortfolioData } from "../types";

// The new function calls your backend proxy
export const parseResume = async (base64Data: string, mimeType: string): Promise<PortfolioData> => {
    try {
        const response = await fetch('/api/generate-portfolio', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ base64Data, mimeType }),
        });

        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }

        // Your FastAPI endpoint returns the JSON directly
        const jsonText = await response.text();
        return JSON.parse(jsonText) as PortfolioData;

    } catch (error) {
        console.error("Error calling backend service:", error);
        throw new Error("Our server failed to parse the resume. Please try again.");
    }
};
```
With this change, you can **remove the `@google/genai` dependency** from your `index.html` as it's no longer needed on the client-side.

### Step 3: Embed the App in Your Website

You have two main options for embedding the React app:

1.  **Using an `<iframe>` (Easiest Method):** This is the simplest way to embed the application while keeping its styles and scripts isolated from your main site.
    ```html
    <!-- In your main website's HTML -->
    <iframe 
      src="/path/to/your/portfolio-architect/index.html" 
      width="100%" 
      height="800px" 
      style="border:none;"
      title="Portfolio Architect AI Tool">
    </iframe>
    ```

2.  **Integrating as a React Component (Advanced):** If your main website is also a React application, you can integrate the `App.tsx` component directly.
    - You would need to ensure the necessary dependencies (`react`, `react-dom`) are loaded by your main site.
    - Create a container `div` in your main site's HTML (e.g., `<div id="portfolio-architect-root"></div>`).
    - Modify `index.tsx` to mount the `<App />` component to that specific div instead of the default `root`.

This backend-proxy approach provides a secure, scalable, and robust way to integrate the Portfolio Architect AI into any website.
