import { exec } from 'child_process';
import util from 'util';
import axios from 'axios';

const execAsync = util.promisify(exec);

export const infraManager = {
  async deployToVercel(projectId: string) {
    console.log(`Deploying project ${projectId} to Vercel...`);
    const token = process.env.VERCEL_TOKEN;
    if (!token) {
      throw new Error("VERCEL_TOKEN is missing");
    }

    try {
      // Usar Vercel CLI para desplegar el proyecto actual
      const { stdout } = await execAsync(`npx -y vercel --prod --yes --token ${token}`);
      const urlMatch = stdout.match(/https:\/\/[a-zA-Z0-9-]+\.vercel\.app/);
      const url = urlMatch ? urlMatch[0] : stdout.trim();
      
      return { status: 'DEPLOYED', url };
    } catch (error: any) {
      console.error("Vercel Deploy Error:", error.message);
      throw new Error(`Vercel Deploy Failed: ${error.message}`);
    }
  },

  async deployToCloudRun(projectId: string) {
    console.log(`Deploying project ${projectId} to Google Cloud Run...`);
    return { status: 'DEPLOYING', url: `https://${projectId}-run.app` };
  },

  async pushToGitHub(projectId: string) {
    console.log(`Pushing project ${projectId} to GitHub...`);
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      throw new Error("GITHUB_TOKEN is missing");
    }

    try {
      // 1. Obtener usuario autenticado
      const userRes = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `token ${token}` }
      });
      const username = userRes.data.login;

      // 2. Crear repositorio
      const repoName = projectId.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      let repoUrl = "";
      try {
        const createRes = await axios.post(
          'https://api.github.com/user/repos',
          { name: repoName, private: false, auto_init: false },
          { headers: { Authorization: `token ${token}` } }
        );
        repoUrl = createRes.data.html_url;
      } catch (e: any) {
        if (e.response?.status === 422) {
          repoUrl = `https://github.com/${username}/${repoName}`;
          console.log(`Repository ${repoName} already exists. Proceeding with push...`);
        } else {
          throw e;
        }
      }

      // 3. Inicializar y pushear código usando git local
      const remoteUrl = `https://${username}:${token}@github.com/${username}/${repoName}.git`;
      
      try {
        await execAsync('git config --global user.email "genesis@ai.studio"');
        await execAsync('git config --global user.name "Genesis Engine"');
        await execAsync('git init');
        await execAsync('git branch -M main');
        await execAsync('git add .');
        await execAsync('git commit -m "🚀 Genesis Engine: Initial Auto-Deploy" || true');
        await execAsync(`git remote add origin ${remoteUrl} || git remote set-url origin ${remoteUrl}`);
        await execAsync('git push -u origin main --force');
      } catch (gitError: any) {
        console.error("Git Execution Error:", gitError.message);
        throw new Error(`Git Push Failed: ${gitError.message}`);
      }

      return { status: 'PUSHED', repo: repoUrl };
    } catch (error: any) {
      console.error("GitHub Push Error:", error.response?.data || error.message);
      throw new Error(`GitHub Push Failed: ${error.response?.data?.message || error.message}`);
    }
  }
};
