import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { updateProjectState } from "./industrialOS";

/**
 * NeuralCore: Motor de Inteligencia Táctica de Alto Rendimiento.
 * Integrado nativamente con IndustrialOS para telemetría en tiempo real.
 */
export class NeuralCore {
    private static instance: NeuralCore;
    private ai: GoogleGenAI | null = null;
    private openai: OpenAI | null = null;
    private useOpenAI: boolean = false;

    private constructor() {
        const openAiKey = process.env.OPENAI_API_KEY?.trim();
        const geminiKey = process.env.GEMINI_API_KEY?.trim();

        if (openAiKey) {
            this.openai = new OpenAI({ apiKey: openAiKey });
            this.useOpenAI = true;
            console.log("🚀 NeuralCore: OpenAI Engine Activated");
        } else if (geminiKey) {
            this.ai = new GoogleGenAI({ apiKey: geminiKey });
            console.log("🚀 NeuralCore: Gemini Engine Activated");
        } else {
            throw new Error("CRITICAL_FAILURE: Ni OPENAI_API_KEY ni GEMINI_API_KEY definidas en el entorno.");
        }
    }

    public static getInstance(): NeuralCore {
        if (!NeuralCore.instance) {
            NeuralCore.instance = new NeuralCore();
        }
        return NeuralCore.instance;
    }

    /**
     * Genera contenido con telemetría industrial integrada.
     */
    public async generate(prompt: string, projectId?: string, systemInstruction?: string): Promise<string> {
        if (projectId) {
            updateProjectState(projectId, 'RESEARCHING', `NeuralCore: Procesando prompt: ${prompt.substring(0, 30)}...`);
        }
        
        try {
            if (!prompt || typeof prompt !== 'string' || prompt.trim() === "") {
                throw new TypeError("INVALID_INPUT: Prompt vacío o inválido.");
            }

            let text = "";

            if (this.useOpenAI && this.openai) {
                const messages: any[] = [];
                if (systemInstruction) {
                    messages.push({ role: "system", content: systemInstruction });
                }
                messages.push({ role: "user", content: prompt });

                const response = await this.openai.chat.completions.create({
                    model: "gpt-4o",
                    messages: messages,
                    temperature: 0.7,
                });
                
                text = response.choices[0]?.message?.content || "";
            } else if (this.ai) {
                // Uso del modelo de razonamiento complejo gemini-3.1-pro-preview
                const response = await this.ai.models.generateContent({
                    model: "gemini-3.1-pro-preview",
                    contents: prompt,
                    config: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        systemInstruction: systemInstruction,
                    }
                });
                text = response.text || "";
            }
            
            if (!text) {
                throw new Error("EMPTY_RESPONSE: La API devolvió una respuesta vacía.");
            }
            
            if (projectId) {
                updateProjectState(projectId, 'RESEARCHING', `NeuralCore: Respuesta generada con éxito.`);
            }
            return text;
            
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Error desconocido";
            if (projectId) {
                updateProjectState(projectId, 'FAILED', `NeuralCore: Fallo crítico - ${errorMessage}`);
            }
            
            console.error(JSON.stringify({
                timestamp: new Date().toISOString(),
                level: "CRITICAL",
                context: "NeuralCore.generate",
                message: errorMessage
            }));
            
            throw new Error("Fallo en la comunicación con el motor de IA.");
        }
    }
}
