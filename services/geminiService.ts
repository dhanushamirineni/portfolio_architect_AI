import { GoogleGenAI, Type } from "@google/genai";
import { PortfolioData } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "The full name of the candidate." },
        title: { type: Type.STRING, description: "The candidate's professional title, like 'Software Engineer' or 'Product Manager'." },
        summary: { type: Type.STRING, description: "A brief professional summary or objective statement from the resume." },
        email: { type: Type.STRING, description: "The candidate's email address." },
        imageUrl: { type: Type.STRING, description: "A URL to a professional-looking profile picture, extracted from a link like a LinkedIn profile if available. If no real URL is found, use a placeholder like 'https://picsum.photos/seed/random_seed/400/400'." },
        links: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "The name of the social or professional link (e.g., 'GitHub', 'LinkedIn')." },
                    url: { type: Type.STRING, description: "The full URL of the link." },
                },
                required: ['name', 'url'],
            }
        },
        skills: {
            type: Type.ARRAY,
            description: "A list of key technical skills, programming languages, and tools.",
            items: { type: Type.STRING },
        },
        experience: {
            type: Type.ARRAY,
            description: "The candidate's professional work experience.",
            items: {
                type: Type.OBJECT,
                properties: {
                    role: { type: Type.STRING },
                    company: { type: Type.STRING },
                    startDate: { type: Type.STRING, description: "Format as 'Month Year', e.g., 'June 2020'." },
                    endDate: { type: Type.STRING, description: "Format as 'Month Year' or 'Present'." },
                    description: { type: Type.STRING, description: "A brief description of responsibilities and achievements in this role." },
                },
                required: ['role', 'company', 'startDate', 'endDate', 'description'],
            },
        },
        projects: {
            type: Type.ARRAY,
            description: "A list of personal or professional projects.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    technologies: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Key technologies used in the project."
                    },
                    demoUrl: { type: Type.STRING, description: "URL to a live demo of the project, if available." },
                    sourceUrl: { type: Type.STRING, description: "URL to the source code repository, if available." },
                },
                required: ['name', 'description', 'technologies'],
            },
        },
    },
    required: ['name', 'title', 'summary', 'email', 'links', 'skills', 'experience', 'projects'],
};


export const parseResume = async (base64Data: string, mimeType: string): Promise<PortfolioData> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { text: "You are an expert resume parser. Analyze the following resume file and extract the information into the provided JSON schema. Be accurate and complete. Prioritize extracting a real profile picture URL if one is available in the resume (e.g., from a LinkedIn profile link). If no actual image URL can be found, then and only then, provide a placeholder URL like 'https://picsum.photos/seed/random_seed/400/400'. Ensure project technologies are concise keywords. Do not include any text outside of the JSON object." },
                    { inlineData: { data: base64Data, mimeType } },
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as PortfolioData;
    } catch (error) {
        console.error("Error parsing resume with Gemini:", error);
        throw new Error("Gemini API failed to parse the resume.");
    }
};