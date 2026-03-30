import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

async function testSimulate() {
  try {
    console.log('Iniciando prueba de estrés: Simulador Financiero...');
    const startTime = Date.now();
    
    const response = await axios.post('http://localhost:3000/api/simulate', {
      saasIdea: 'Plataforma de IA para optimizar rutas logísticas en tiempo real para flotas de camiones en México.'
    });
    
    const endTime = Date.now();
    console.log(`✅ Prueba exitosa. Tiempo de respuesta: ${endTime - startTime}ms`);
    console.log('Resultados de la simulación:');
    console.log(JSON.stringify(response.data, null, 2));
    
  } catch (error: any) {
    console.error('❌ Error en la prueba de simulación:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testSimulate();
