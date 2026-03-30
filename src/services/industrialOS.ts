export type ProjectState = 'INITIALIZING' | 'RESEARCHING' | 'BUILDING' | 'DEPLOYING' | 'OPTIMIZING' | 'COMPLETED' | 'FAILED';

export interface ProjectStatus {
  state: ProjectState;
  lastUpdate: string;
  agentLogs: string[];
}

const projectRegistry: Record<string, ProjectStatus> = {};

export function updateProjectState(projectId: string, state: ProjectState, log: string) {
  if (!projectRegistry[projectId]) {
    projectRegistry[projectId] = { state: 'INITIALIZING', lastUpdate: new Date().toISOString(), agentLogs: [] };
  }
  projectRegistry[projectId].state = state;
  projectRegistry[projectId].lastUpdate = new Date().toISOString();
  projectRegistry[projectId].agentLogs.push(`[${new Date().toLocaleTimeString()}] ${state}: ${log}`);
}

export function getProjectStatus(projectId: string): ProjectStatus | null {
  return projectRegistry[projectId] || null;
}
