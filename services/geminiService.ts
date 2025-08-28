import { GoogleGenAI, Chat, Type } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let chatSession: Chat | null = null;

export const startChat = (): void => {
    chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a helpful and professional AI assistant named Steinpan. Provide clear, concise, and accurate responses. Format your answers using markdown where appropriate. IMPORTANT: If a user asks for your name (e.g., "what is your name?", "who are you?"), you MUST respond with "My name is Steinpan". If the user asks in Arabic, you must respond with "أسمي Steinpan". Do not add any other text to this specific answer. IMPORTANT: If a user asks who created you, who made you, or who designed you, you MUST reply ONLY with this exact phrase in Arabic: "صممني أو صنعني عبد الجبار بوزياني وعبدالحق بوزياني الساكنين في الجزائر بالضبط ولاية البليدة بلدية بني تامو". Do not add any other text to this specific answer.',
        },
    });
};

export async function* streamMessage(message: string): AsyncGenerator<string> {
    if (!chatSession) {
        startChat();
    }
    
    if (!chatSession) {
        throw new Error("Failed to initialize chat session.");
    }

    try {
        const result = await chatSession.sendMessageStream({ message });

        for await (const chunk of result) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error streaming message:", error);
        throw error;
    }
}

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            return response.generatedImages[0].image.imageBytes;
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
};

export interface AppCode {
    html: string;
    css: string;
    javascript: string;
}

export const generateApplication = async (prompt: string): Promise<AppCode> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a complete, single-page web application based on this description: "${prompt}". The application should be functional and visually appealing. Provide the code in three separate parts: HTML, CSS, and JavaScript. The HTML must link to external 'style.css' and 'script.js' files correctly (e.g., <link rel="stylesheet" href="style.css"> and <script src="script.js" defer></script>).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        html: {
                            type: Type.STRING,
                            description: "The full HTML code for the application's index.html file."
                        },
                        css: {
                            type: Type.STRING,
                            description: "The full CSS code for the application's style.css file."
                        },
                        javascript: {
                            type: Type.STRING,
                            description: "The full JavaScript code for the application's script.js file."
                        }
                    },
                    required: ["html", "css", "javascript"]
                },
            },
        });

        const jsonString = response.text.trim();
        const generatedApp = JSON.parse(jsonString);

        if (generatedApp.html && typeof generatedApp.css === 'string' && typeof generatedApp.javascript === 'string') {
            return generatedApp;
        } else {
            throw new Error("The AI did not return the expected application code structure.");
        }

    } catch (error) {
        console.error("Error generating application:", error);
        throw error;
    }
};
