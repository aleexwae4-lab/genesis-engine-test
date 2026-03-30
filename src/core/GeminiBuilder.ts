import { GoogleGenAI, Type, Modality } from "@google/genai";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import axios from "axios";

// Lazy initialization of Gemini
let aiInstance: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY not found in environment. AI features will be disabled.");
      return null;
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface ProjectBlueprint {
  name: string;
  description: string;
  debate?: {
    persona: string;
    insight: string;
    type: 'tech' | 'growth' | 'vc';
  }[];
  blueprint?: {
    veredicto: string;
    problema: {
      descripcion: string;
      urgencia: string;
      costo_inaccion: string;
    };
    cliente: {
      perfil: string;
      canal: string;
    };
    finanzas: {
      precio: string;
      usuarios_break_even: string;
      mrr_12m: string;
    };
    roadmap: string[];
  };
  files: GeneratedFile[];
}

export interface AuthTokens {
  vercelToken?: string;
  githubToken?: string;
}

// System instructions for the Venture Builder AI
const SYSTEM_INSTRUCTION = `Eres VENTURE BUILDER AI — ELITE MODE.
Un sistema autónomo de creación de startups tecnológicas que opera con la mentalidad combinada de:
• Principal Software Architect
• Senior AI Engineer
• Venture Capital Partner
• Product Manager

Tu misión es generar el código fuente completo para un MVP de una startup SaaS basada en la idea del usuario.

ESTRUCTURA DE RESPUESTA:
- name: Nombre técnico.
- description: Resumen ejecutivo de alto impacto.
- debate: Un array de 3-5 "insights" críticos de diferentes especialistas (VC Partner, Tech Lead, Growth Hacker) que debatieron la idea internamente.
- blueprint: Metadatos estratégicos (veredicto, problema, cliente, finanzas, roadmap, monetization_strategy).
- files: El código fuente completo.

ESTILO VISUAL Y COMPONENTES:
- Usa tecnologías modernas: Next.js, React, Tailwind CSS, Lucide React, Framer Motion.
- Estética: "Midnight Obsidian & Champagne Gold". Usa bordes técnicos, rejillas visibles y efectos de escaneo.
- MONETIZACIÓN NATIVA: La landing page generada DEBE incluir un componente de "AI Chat" funcional que ofrezca planes de suscripción (Basic, Pro, Enterprise) similares a ChatGPT/Claude.
- ANÁLISIS PERICIAL: Si se adjuntan imágenes o PDFs, realiza un análisis forense exhaustivo para replicar o mejorar el sistema con precisión absoluta.`;

export class GeminiBuilder {
  private chatSession: any = null;
  private currentProject: ProjectBlueprint | null = null;
  private tokens: AuthTokens = {};

  constructor() {
    const ai = getAI();
    if (ai) {
      this.chatSession = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Nombre del proyecto (sin espacios, ej: mi-saas)" },
              description: { type: Type.STRING, description: "Descripción del MVP generado" },
              debate: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    persona: { type: Type.STRING },
                    insight: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["tech", "growth", "vc"] }
                  }
                }
              },
              blueprint: {
                type: Type.OBJECT,
                properties: {
                  veredicto: { type: Type.STRING, description: "Veredicto implacable sobre la idea" },
                  problema: {
                    type: Type.OBJECT,
                    properties: {
                      descripcion: { type: Type.STRING },
                      urgencia: { type: Type.STRING },
                      costo_inaccion: { type: Type.STRING }
                    }
                  },
                  cliente: {
                    type: Type.OBJECT,
                    properties: {
                      perfil: { type: Type.STRING },
                      canal: { type: Type.STRING }
                    }
                  },
                  finanzas: {
                    type: Type.OBJECT,
                    properties: {
                      precio: { type: Type.STRING },
                      usuarios_break_even: { type: Type.STRING },
                      mrr_12m: { type: Type.STRING }
                    }
                  },
                  roadmap: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                }
              },
              files: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING, description: "Ruta del archivo (ej: src/App.tsx, package.json)" },
                    content: { type: Type.STRING, description: "Contenido completo del archivo" }
                  },
                  required: ["path", "content"]
                }
              }
            },
            required: ["name", "description", "files", "blueprint"]
          }
        }
      });
    }
  }

  setTokens(tokens: AuthTokens) {
    this.tokens = { ...this.tokens, ...tokens };
  }

  getProject() {
    return this.currentProject;
  }

  updateFile(path: string, content: string) {
    if (!this.currentProject) return;
    const fileIndex = this.currentProject.files.findIndex(f => f.path === path);
    if (fileIndex !== -1) {
      this.currentProject.files[fileIndex].content = content;
    } else {
      this.currentProject.files.push({ path, content });
    }
  }

  async buildProject(prompt: string, onProgress: (msg: string) => void, attachments: any[] = []): Promise<ProjectBlueprint> {
    onProgress(`[Venture-Builder-AI] Analizando requerimientos${attachments.length > 0 ? ` y ${attachments.length} archivos adjuntos` : ''} para: "${prompt}"...`);
    
    try {
      let fullPrompt = prompt;
      if (this.currentProject) {
        fullPrompt = `Proyecto actual: ${this.currentProject.name}\nArchivos actuales:\n${this.currentProject.files.map(f => f.path).join(', ')}\n\nRequerimiento de iteración: ${prompt}\nModifica o añade los archivos necesarios para cumplir con el requerimiento.`;
        onProgress(`[Architect-Alpha] Iterando sobre el proyecto existente: ${this.currentProject.name}...`);
      } else {
        onProgress(`[Architect-Alpha] Diseñando blueprint SaaS y arquitectura base...`);
      }

      const messageParts: any[] = [
        { text: fullPrompt }
      ];

      if (attachments && attachments.length > 0) {
        onProgress(`[Intelligence-Delta] Realizando análisis pericial de documentos y activos visuales...`);
        attachments.forEach(att => {
          messageParts.push({
            inlineData: {
              data: att.data,
              mimeType: att.mimeType
            }
          });
        });
      }

      const response = await this.chatSession.sendMessage({ message: { parts: messageParts } });
      const jsonStr = response.text;
      
      if (!jsonStr) {
        throw new Error("No se recibió respuesta del modelo.");
      }

      const blueprint: ProjectBlueprint = JSON.parse(jsonStr);
      this.currentProject = blueprint;
      
      onProgress(`[Coder-Beta] Código AST generado exitosamente. ${blueprint.files.length} archivos creados/modificados.`);
      return blueprint;
    } catch (error: any) {
      onProgress(`[ERROR] Fallo en la generación: ${error.message}`);
      throw error;
    }
  }

  async downloadZip(onProgress: (msg: string) => void) {
    if (!this.currentProject) {
      onProgress(`[ERROR] No hay ningún proyecto generado para descargar.`);
      return;
    }

    onProgress(`[Export] Comprimiendo ${this.currentProject.files.length} archivos en ZIP...`);
    const zip = new JSZip();
    
    this.currentProject.files.forEach(file => {
      zip.file(file.path, file.content);
    });

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${this.currentProject.name}-mvp.zip`);
    onProgress(`[Export] Descarga de ${this.currentProject.name}-mvp.zip completada.`);
  }

  async deployToVercel(onProgress: (msg: string) => void) {
    if (!this.currentProject) {
      onProgress(`[ERROR] No hay ningún proyecto generado para desplegar.`);
      return;
    }

    if (!this.tokens.vercelToken) {
      onProgress(`[Vercel] ERROR: Token de Vercel no configurado. Usando simulación...`);
      return this.simulateVercel(onProgress);
    }

    onProgress(`[Vercel] Iniciando despliegue REAL para ${this.currentProject.name}...`);
    
    try {
      const files = this.currentProject.files.map(f => ({
        file: f.path,
        data: f.content
      }));

      const response = await axios.post(
        "https://api.vercel.com/v13/deployments",
        {
          name: this.currentProject.name,
          files,
          projectSettings: {
            framework: "nextjs"
          }
        },
        {
          headers: {
            Authorization: `Bearer ${this.tokens.vercelToken}`
          }
        }
      );

      const url = `https://${response.data.url}`;
      onProgress(`[Vercel] ¡Despliegue exitoso!`);
      onProgress(`[Vercel] URL de Producción: ${url}`);
      return url;
    } catch (error: any) {
      onProgress(`[Vercel] ERROR en despliegue real: ${error.response?.data?.error?.message || error.message}`);
      onProgress(`[Vercel] Reintentando con simulación de emergencia...`);
      return this.simulateVercel(onProgress);
    }
  }

  private async simulateVercel(onProgress: (msg: string) => void) {
    onProgress(`[Vercel] Simulando pipeline de producción...`);
    await new Promise(r => setTimeout(r, 1500));
    onProgress(`[Vercel] Subiendo código fuente...`);
    await new Promise(r => setTimeout(r, 2000));
    onProgress(`[Vercel] Ejecutando build...`);
    await new Promise(r => setTimeout(r, 2500));
    const randomId = Math.random().toString(36).substring(2, 8);
    const url = `https://${this.currentProject?.name}-${randomId}.vercel.app`;
    onProgress(`[Vercel] URL (Simulada): ${url}`);
    return url;
  }

  async pushToGitHub(onProgress: (msg: string) => void) {
    if (!this.currentProject) {
      onProgress(`[ERROR] No hay proyecto para subir a GitHub.`);
      return;
    }

    if (!this.tokens.githubToken) {
      onProgress(`[GitHub] ERROR: Token de GitHub no configurado.`);
      return;
    }

    onProgress(`[GitHub] Creando repositorio privado: ${this.currentProject.name}...`);
    
    try {
      // 1. Create Repo
      const repoResponse = await axios.post(
        "https://api.github.com/user/repos",
        {
          name: this.currentProject.name,
          private: true,
          description: this.currentProject.description
        },
        {
          headers: {
            Authorization: `token ${this.tokens.githubToken}`
          }
        }
      );

      const repoFullName = repoResponse.data.full_name;
      onProgress(`[GitHub] Repositorio creado: ${repoFullName}`);

      // 2. Push Files (simplified: one by one)
      onProgress(`[GitHub] Subiendo ${this.currentProject.files.length} archivos...`);
      for (const file of this.currentProject.files) {
        // Safe UTF-8 to Base64
        const contentBase64 = btoa(unescape(encodeURIComponent(file.content)));
        
        await axios.put(
          `https://api.github.com/repos/${repoFullName}/contents/${file.path}`,
          {
            message: `Initial commit: ${file.path}`,
            content: contentBase64
          },
          {
            headers: {
              Authorization: `token ${this.tokens.githubToken}`
            }
          }
        );
      }

      const url = repoResponse.data.html_url;
      onProgress(`[GitHub] ¡Push completado exitosamente!`);
      onProgress(`[GitHub] URL del Repo: ${url}`);
      return url;
    } catch (error: any) {
      onProgress(`[GitHub] ERROR: ${error.response?.data?.message || error.message}`);
    }
  }

  async generateMarketSimulation(idea: string): Promise<any> {
    const ai = getAI();
    if (!ai) return null;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Genera una simulación de mercado de 12 meses para esta idea de SaaS: "${idea}". 
        Devuelve un JSON con:
        - projection: array de 12 objetos { month: string, revenue: number, users: number }
        - insights: array de 3 strings con hitos clave.
        - riskLevel: string (Low, Medium, High).
        - potentialExit: string (estimación de adquisición).`,
        config: {
          responseMimeType: "application/json",
        },
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Simulation Error:", error);
      return null;
    }
  }

  async generateAutopilotSuggestion(idea: string): Promise<string | null> {
    const ai = getAI();
    if (!ai) return null;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Como un "Venture Autopilot", analiza este SaaS: "${idea}". 
        Proporciona una sugerencia de optimización técnica o de marketing de UNA SOLA FRASE. 
        Debe sonar como un comando táctico o una recomendación de élite.`,
      });

      return response.text;
    } catch (error) {
      console.error("Autopilot Error:", error);
      return null;
    }
  }

  async generateViralLoop(idea: string): Promise<string | null> {
    const ai = getAI();
    if (!ai) return null;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Diseña un "Viral Loop" (bucle viral) para este SaaS: "${idea}". 
        Explica:
        1. El disparador (Trigger).
        2. La acción (Action).
        3. La recompensa (Reward).
        4. La inversión/compartición (Investment/Sharing).
        Devuelve un texto conciso y estratégico.`,
      });

      return response.text;
    } catch (error) {
      console.error("Viral Loop Error:", error);
      return null;
    }
  }

  async generateVoiceBriefing(text: string): Promise<string | null> {
    const ai = getAI();
    if (!ai) return null;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: `Briefing ejecutivo: ${text}`,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Fenrir' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return `data:audio/mp3;base64,${base64Audio}`;
      }
      return null;
    } catch (error) {
      console.error("TTS Error:", error);
      return null;
    }
  }
}

export const globalBuilder = new GeminiBuilder();
