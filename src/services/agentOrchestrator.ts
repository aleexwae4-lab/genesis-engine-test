import { NeuralCore } from "./NeuralCore";
import { updateProjectState } from "./industrialOS";

export const agents = [
  { name: "market_research_agent", role: "valida idea y demanda", prompt: "Analiza si esta idea genera dinero, cliente y urgencia" },
  { name: "offer_agent", role: "crea oferta irresistible", prompt: "Convierte la idea en una oferta que venda con precio" },
  { name: "landing_agent", role: "crea landing", prompt: "Genera landing page en next.js optimizada para conversión" },
  { name: "branding_agent", role: "identidad visual", prompt: "Define branding premium estilo apple minimalista" },
  { name: "growth_agent", role: "adquisición", prompt: "Crea estrategia de tráfico y viralidad" }
];

export async function runAgents(idea: string, projectId: string) {
  const neuralCore = NeuralCore.getInstance();
  const results: Record<string, string> = {};
  updateProjectState(projectId, 'RESEARCHING', `Iniciando orquestación para: ${idea}`);

  for (const agent of agents) {
    try {
      updateProjectState(projectId, 'RESEARCHING', `Ejecutando agente: ${agent.name}`);
      const response = await neuralCore.generate(`${idea} ${agent.prompt}`, projectId);
      results[agent.name] = response || "No response";
    } catch (error) {
      console.error(`Error running agent ${agent.name}:`, error);
      results[agent.name] = "Error generating response";
    }
  }
  updateProjectState(projectId, 'COMPLETED', 'Orquestación finalizada.');

  return results;
}
