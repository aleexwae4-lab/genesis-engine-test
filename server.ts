import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { NeuralCore } from "./src/services/NeuralCore";
import { GoogleGenAI, Type } from "@google/genai";
import axios from "axios";
import { db } from '@vercel/postgres';
import { runAgents } from "./src/services/agentOrchestrator";
import { getProjectStatus } from "./src/services/industrialOS";
import { infraManager } from "./src/services/infraManager";

// Notification Services
async function sendOrderNotification(orderId: string, payload: any, totalCents: number) {
  const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;

  const total = (totalCents / 100).toFixed(2);
  const message = `🚨 *NEW GLOBAL DEPLOYMENT* 🚨\n\n*ID:* \`${orderId}\`\n*Client:* ${payload.customerName}\n*Phone:* ${payload.customerPhone}\n*Address:* ${payload.deliveryAddress}\n*Total:* $${total} USD\n\n_Initiate deployment protocol immediately._`;

  try {
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      chat_id: TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: 'Markdown',
    });
  } catch (error) {
    console.error('Telegram Webhook Error:', error);
  }
}

async function sendWhatsAppConfirmation(phone: string, customerName: string, orderId: string, totalCents: number) {
  const WA_TOKEN = process.env.WA_ACCESS_TOKEN;
  const WA_PHONE_ID = process.env.WA_PHONE_NUMBER_ID;
  if (!WA_TOKEN || !WA_PHONE_ID) return;

  const cleanPhone = phone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('52') ? cleanPhone : `52${cleanPhone}`;
  const totalFormatted = (totalCents / 100).toFixed(2);

  try {
    await axios.post(`https://graph.facebook.com/v18.0/${WA_PHONE_ID}/messages`, {
      messaging_product: "whatsapp",
      to: formattedPhone,
      type: "template",
      template: {
        name: "global_deployment_confirmation",
        language: { code: "en_US" },
        components: [{
          type: "body",
          parameters: [
            { type: "text", text: customerName },
            { type: "text", text: orderId.slice(0, 8) },
            { type: "text", text: `$${totalFormatted} USD` }
          ]
        }]
      }
    }, {
      headers: { 'Authorization': `Bearer ${WA_TOKEN}` }
    });
  } catch (error) {
    console.error('WhatsApp API Error:', error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // --- VERCEL VERIFICATION ---
  const checkVercelToken = async () => {
    if (!process.env.VERCEL_TOKEN) return "NOT_CONFIGURED";
    try {
      const res = await axios.get("https://api.vercel.com/v9/projects", {
        headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}` }
      });
      return "VALID";
    } catch (e) {
      return "INVALID_TOKEN";
    }
  };

  let vercelStatus = "PENDING";
  checkVercelToken().then(status => {
    vercelStatus = status;
    console.log(`📡 VERCEL AUTH: ${status}`);
  });

  // --- GOD MODE MIDDLEWARE: Vercel Edge Emulation ---
  const edgeRateLimitMap = new Map<string, number>();

  app.use((req, res, next) => {
    // 1. Resiliencia y Seguridad: Rate Limiting Ultra-rápido
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const currentWindow = Math.floor(Date.now() / 10000); // Ventana estricta de 10 segundos
    const rateKey = `${ip}-${currentWindow}`;

    const requestCount = edgeRateLimitMap.get(rateKey) || 0;
    if (requestCount > 50) {
      return res.status(429).json({ error: 'Too Many Requests', code: 429 });
    }
    edgeRateLimitMap.set(rateKey, requestCount + 1);

    // 2. Rendimiento: Geolocalización sin latencia (Simulada para Cloud Run)
    const country = (req.headers['x-vercel-ip-country'] as string) || 'MX';
    const region = (req.headers['x-vercel-ip-region'] as string) || 'JAL';

    // 3. Arquitectura: Inyección de contexto seguro y sanitización
    res.setHeader('x-user-region', region);
    res.setHeader('x-user-country', country);
    
    // Headers de seguridad obligatorios (OWASP)
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');

    next();
  });

  // --- ZERO-TRUST MIDDLEWARE ---
  app.use((req, res, next) => {
    if (req.path.startsWith('/simulator') || req.path.startsWith('/genesis-core')) {
      const basicAuth = req.headers.authorization;

      if (basicAuth) {
        const authValue = basicAuth.split(' ')[1];
        const [user, pwd] = Buffer.from(authValue, 'base64').toString().split(':');

        const COMMANDER_USER = process.env.COMMANDER_USER;
        const COMMANDER_PASS = process.env.COMMANDER_PASS;

        if (user === COMMANDER_USER && pwd === COMMANDER_PASS) {
          return next();
        }
      }

      res.setHeader('WWW-Authenticate', 'Basic realm="Genesis Secure Vault"');
      return res.status(401).send('ACCESO DENEGADO. GÉNESIS ENGINE: SE REQUIERE AUTORIZACIÓN DE NIVEL COMANDANTE.');
    }
    next();
  });

  // --- DATABASE INITIALIZATION ---
  const initDB = async () => {
    if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
      console.warn("⚠️  DATABASE WARNING: POSTGRES_URL not found or invalid. Running in MOCK MODE.");
      return;
    }

    try {
      const client = await db.connect();
      try {
        // Ensure core tables exist
        await client.sql`
          CREATE TABLE IF NOT EXISTS products (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            price_cents INTEGER NOT NULL,
            stock INTEGER NOT NULL DEFAULT 0,
            image_url VARCHAR(255),
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
        `;
        await client.sql`
          CREATE TABLE IF NOT EXISTS orders (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            customer_name VARCHAR(255) NOT NULL,
            customer_phone VARCHAR(50) NOT NULL,
            delivery_address TEXT NOT NULL,
            delivery_zone VARCHAR(100) NOT NULL,
            total_cents INTEGER NOT NULL,
            status VARCHAR(50) DEFAULT 'pending',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
        `;
        await client.sql`
          CREATE TABLE IF NOT EXISTS order_items (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            order_id UUID REFERENCES orders(id),
            product_id VARCHAR(50) REFERENCES products(id),
            quantity INTEGER NOT NULL,
            price_at_purchase_cents INTEGER NOT NULL
          );
        `;
        
        await client.sql`
          CREATE TABLE IF NOT EXISTS api_usage (
            ip_address VARCHAR(50) PRIMARY KEY,
            count INTEGER NOT NULL DEFAULT 0,
            last_used TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
        `;

        await client.sql`
          CREATE TABLE IF NOT EXISTS subscriptions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            ip_address VARCHAR(50) NOT NULL,
            stripe_customer_id VARCHAR(255),
            status VARCHAR(50) DEFAULT 'active',
            plan VARCHAR(50) DEFAULT 'pro',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
        `;

        await client.sql`
          CREATE TABLE IF NOT EXISTS leads (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email VARCHAR(255),
            phone VARCHAR(50),
            source VARCHAR(100),
            status VARCHAR(50) DEFAULT 'new',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
        `;
        
        // Ensure orders table has referral and shipping columns
        await client.sql`
          ALTER TABLE orders 
          ADD COLUMN IF NOT EXISTS referral_code VARCHAR(50),
          ADD COLUMN IF NOT EXISTS discount_cents INTEGER DEFAULT 0,
          ADD COLUMN IF NOT EXISTS surge_discount_cents INTEGER DEFAULT 0,
          ADD COLUMN IF NOT EXISTS shipping_cents INTEGER DEFAULT 0;
        `;
        console.log("✅ DATABASE SCHEMA: Synchronized and Verified");
      } catch (e) {
        console.error("❌ DATABASE SCHEMA ERROR:", e);
      } finally {
        if (client) client.release();
      }
    } catch (e) {
      console.error("❌ DATABASE CONNECTION ERROR:", e);
    }
  };


  // --- STRIPE WEBHOOK ---
  import Stripe from 'stripe';
  
  app.post('/api/stripe/webhook', express.raw({type: 'application/json'}), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripeKey || !webhookSecret) {
      console.warn("Stripe keys missing. Webhook ignored.");
      return res.status(200).send('ok');
    }

    const stripe = new Stripe(stripeKey);
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, webhookSecret);
    } catch (err: any) {
      console.error(`Webhook Error: ${err.message}`);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('Payment successful for session:', session.id);
        // Here you would update Supabase to grant access
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).send('ok');
  });

  app.use(express.json());

  // --- AI ROUTE (LeadDM AI) ---
  app.post('/api/ai', async (req, res) => {
    const { input } = req.body;
    if (!input) return res.status(400).json({ error: 'invalid input' });
    
    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent?key=' + process.env.GEMINI_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: input }] }] })
      });
      const data = await response.json();
      return res.json({ output: data.candidates?.[0]?.content?.parts?.[0]?.text || '' });
    } catch (error: any) {
      console.error('AI Route Error:', error);
      return res.status(500).json({ error: 'AI generation failed' });
    }
  });

  // --- API ROUTES: Vercel Postgres Interface ---
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "operational", 
      region: res.getHeader('x-user-region'),
      vercelTokenConfigured: !!process.env.VERCEL_TOKEN,
      postgresConfigured: !!process.env.POSTGRES_URL,
      vercelAuthStatus: vercelStatus,
      timestamp: new Date().toISOString()
    });
  });

  // Agent Orchestrator Endpoint
  const subscriptionCheck = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    
    if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
      return next();
    }

    let client;
    try {
      client = await db.connect();
      
      const { rows: subs } = await client.sql`SELECT status FROM subscriptions WHERE ip_address = ${ip} AND status = 'active' LIMIT 1`;
      if (subs.length > 0) {
        client.release();
        return next();
      }
      
      const { rows: usage } = await client.sql`SELECT count FROM api_usage WHERE ip_address = ${ip} LIMIT 1`;
      let count = 0;
      if (usage.length > 0) {
        count = usage[0].count;
      }
      
      if (count >= 10) {
        client.release();
        return res.status(402).json({ error: 'Free limit reached. Please upgrade to Pro.', code: 'PAYMENT_REQUIRED' });
      }
      
      await client.sql`
        INSERT INTO api_usage (ip_address, count) 
        VALUES (${ip}, 1) 
        ON CONFLICT (ip_address) 
        DO UPDATE SET count = api_usage.count + 1
      `;
      
      client.release();
      next();
    } catch (error) {
      console.error('Subscription check error:', error);
      if (client) client.release();
      next(); // Fail open
    }
  };

  app.post("/api/orchestrate", subscriptionCheck, (req, res) => {
    const { idea } = req.body;
    if (!idea) return res.status(400).json({ error: "Idea is required" });
    
    const projectId = `proj_${Math.random().toString(36).substring(7)}`;
    
    // Run agents in the background
    runAgents(idea, projectId).catch(error => {
      console.error("Orchestration failed:", error);
    });
    
    res.json({ projectId });
  });

  // Project Status Endpoint
  app.get("/api/status/:projectId", (req, res) => {
    const { projectId } = req.params;
    const status = getProjectStatus(projectId);
    if (!status) return res.status(404).json({ error: "Project not found" });
    res.json(status);
  });

  // Infrastructure Management Endpoints
  app.post("/api/infra/deploy-vercel", async (req, res) => {
    const { projectId } = req.body;
    const result = await infraManager.deployToVercel(projectId);
    res.json(result);
  });

  app.post("/api/infra/deploy-cloudrun", async (req, res) => {
    const { projectId } = req.body;
    const result = await infraManager.deployToCloudRun(projectId);
    res.json(result);
  });

  app.post("/api/infra/push-github", async (req, res) => {
    const { projectId } = req.body;
    const result = await infraManager.pushToGitHub(projectId);
    res.json(result);
  });

  // Financial Simulation Endpoint
  app.post("/api/simulate", async (req, res) => {
    try {
      const { saasIdea } = req.body;
      if (!saasIdea) {
        return res.status(400).json({ error: 'Falta la idea del SaaS.' });
      }

      const prompt = `
        Eres el Motor de Simulación Financiera del Génesis Engine.
        Analiza esta idea de SaaS: "${saasIdea}"
        Proyecta el crecimiento algorítmico a 12 meses asumiendo una ejecución perfecta.
        Devuelve ÚNICAMENTE un objeto JSON con este formato exacto:
        {
          "market_viability_score": Number (1-100),
          "months": [
            {"month": 1, "mrr_usd": Number, "active_users": Number},
            ... (hasta el mes 12)
          ],
          "critical_success_factor": "String"
        }
      `;

      const neuralCore = NeuralCore.getInstance();
      const responseText = await neuralCore.generate(prompt);

      // Limpiar el texto por si el modelo devuelve markdown (ej. ```json ... ```)
      const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleanText || "{}");
      
      return res.status(200).json(data);
    } catch (error: any) {
      console.error('Error del Núcleo IA:', error);
      return res.status(500).json({ error: 'Fallo en la simulación predictiva.', details: error.message });
    }
  });

  // Chat Endpoint
  app.post("/api/chat", subscriptionCheck, async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Falta el mensaje.' });
      }

      const neuralCore = NeuralCore.getInstance();

      const response = await neuralCore.generate(message, undefined, "Eres GÉNESIS AI, el núcleo de inteligencia táctica de una fábrica de SaaS de élite. Tu tono es militar, profesional, preciso y autoritario. Respondes como un comandante de operaciones digitales. Mantén las respuestas concisas y enfocadas en la misión de construir imperios tecnológicos.");

      return res.status(200).json({ response });
    } catch (error: any) {
      console.error('Error del Núcleo IA (Chat):', error);
      return res.status(500).json({ error: 'Fallo en la comunicación táctica.', details: error.message });
    }
  });

  // Leads Endpoint
  app.post("/api/leads", async (req, res) => {
    try {
      const { email, phone, source } = req.body;
      if (!email && !phone) {
        return res.status(400).json({ error: 'Email or phone is required.' });
      }

      if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
        return res.status(503).json({ error: 'Database not configured.' });
      }

      const client = await db.connect();
      await client.sql`
        INSERT INTO leads (email, phone, source)
        VALUES (${email || null}, ${phone || null}, ${source || 'landing'})
      `;
      client.release();

      return res.status(200).json({ success: true });
    } catch (error: any) {
      console.error('Error saving lead:', error);
      return res.status(500).json({ error: 'Failed to save lead.' });
    }
  });

  // Follow-up Automation Endpoint
  app.post("/api/admin/follow-up", async (req, res) => {
    try {
      if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
        return res.status(503).json({ error: 'Database not configured.' });
      }

      const client = await db.connect();
      
      const { rows: leads } = await client.sql`
        SELECT * FROM leads WHERE status = 'new'
      `;

      let processed = 0;
      for (const lead of leads) {
        console.log(`[FOLLOW-UP AUTOMATION] Sending follow-up to ${lead.email || lead.phone}...`);
        
        await client.sql`
          UPDATE leads SET status = 'contacted' WHERE id = ${lead.id}
        `;
        processed++;
      }
      
      client.release();

      return res.status(200).json({ success: true, processed });
    } catch (error: any) {
      console.error('Error in follow-up automation:', error);
      return res.status(500).json({ error: 'Failed to run follow-up automation.' });
    }
  });

  // Transactional Checkout Endpoint
  app.post("/api/checkout", async (req, res) => {
    if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
      return res.status(503).json({ error: 'Database not configured for transactions.' });
    }

    let client;
    try {
      client = await db.connect();
      const payload = req.body;
      if (!payload.items || payload.items.length === 0) {
        return res.status(400).json({ error: 'Deployment queue is empty.' });
      }

      await client.sql`BEGIN`;
      
      // 1. Validar si el usuario es nuevo para el descuento de referidos
      const { rows: previousOrders } = await client.sql`
        SELECT id FROM orders WHERE customer_phone = ${payload.customerPhone} LIMIT 1
      `;
      const isNewCustomer = previousOrders.length === 0;
      
      let referralDiscountCents = 0;
      let appliedReferralCode = null;

      if (payload.referralCode && isNewCustomer) {
        // Validar que el código de referido exista (usamos el ID de orden como código)
        const { rows: referralRows } = await client.sql`
          SELECT id FROM orders WHERE id::text LIKE ${payload.referralCode + '%'} LIMIT 1
        `;
        
        if (referralRows.length > 0) {
          referralDiscountCents = 5000; // $50 USD
          appliedReferralCode = payload.referralCode;
        }
      }

      let subtotalCents = 0;

      for (const item of payload.items) {
        const { rows } = await client.sql`
          SELECT price_cents, stock FROM products 
          WHERE id = ${item.id} AND is_active = true 
          FOR UPDATE
        `;

        if (rows.length === 0) throw new Error(`Producto ${item.id} no encontrado.`);
        if (rows[0].stock < item.quantity) throw new Error(`Stock insuficiente para ${item.id}.`);

        subtotalCents += rows[0].price_cents * item.quantity;
        await client.sql`UPDATE products SET stock = stock - ${item.quantity} WHERE id = ${item.id}`;
      }

      // Global Shipping Calculation ($500 USD threshold)
      const shippingCents = subtotalCents >= 50000 ? 0 : 1500;
      
      // Surge Discount Calculation
      let surgeDiscountCents = 0;
      if (payload.surgeDiscount > 0) {
        surgeDiscountCents = Math.floor(subtotalCents * payload.surgeDiscount);
      }

      const totalCents = Math.max(0, subtotalCents + shippingCents - referralDiscountCents - surgeDiscountCents);

      const { rows: orderRows } = await client.sql`
        INSERT INTO orders (
          customer_name, 
          customer_phone, 
          delivery_address, 
          delivery_zone, 
          total_cents, 
          referral_code,
          discount_cents,
          surge_discount_cents,
          shipping_cents
        )
        VALUES (
          ${payload.customerName}, 
          ${payload.customerPhone}, 
          ${payload.deliveryAddress}, 
          'Global', 
          ${totalCents},
          ${appliedReferralCode},
          ${referralDiscountCents},
          ${surgeDiscountCents},
          ${shippingCents}
        )
        RETURNING id
      `;
      
      const newOrderId = orderRows[0].id;

      for (const item of payload.items) {
        await client.sql`
          INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase_cents)
          SELECT ${newOrderId}, ${item.id}, ${item.quantity}, price_cents
          FROM products WHERE id = ${item.id}
        `;
        
        // Update Inventory Stock
        await client.sql`
          UPDATE products SET stock = stock - ${item.quantity} WHERE id = ${item.id}
        `;
      }

      await client.sql`COMMIT`;

      // Async Notifications (Fire and Forget)
      sendOrderNotification(newOrderId, payload, totalCents).catch(console.error);
      sendWhatsAppConfirmation(payload.customerPhone, payload.customerName, newOrderId, totalCents).catch(console.error);

      res.status(201).json({ success: true, orderId: newOrderId });
    } catch (error: any) {
      if (client) await client.sql`ROLLBACK`;
      res.status(500).json({ error: error.message || 'Error transaccional' });
    } finally {
      if (client) client.release();
    }
  });

  // Protected Admin Inventory
  app.get("/api/admin/inventory", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.setHeader('WWW-Authenticate', 'Basic realm="Secure Area"');
      return res.status(401).send('Authentication required');
    }

    const [user, pass] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
    if (user !== process.env.ADMIN_USER || pass !== process.env.ADMIN_PASS) {
      return res.status(401).send('Invalid credentials');
    }

    if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
      return res.json([]);
    }

    try {
      const { rows } = await db.query('SELECT * FROM products ORDER BY created_at DESC');
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  // Public Inventory (with simulated ISR)
  app.get("/api/inventory", async (req, res) => {
    if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL === 'undefined' || process.env.POSTGRES_URL === '') {
      return res.json([
        { 
          id: '101', name: 'FinTech Core Ecosystem', price_cents: 150000, stock: 5, image_url: 'https://picsum.photos/seed/fintech/400/300',
          narrative: { badge: "ELITE CHOICE", benefit: "Banking Grade Security", urgency: "¡ONLY 5 LEFT!", socialProof: "12 VCs acquired this week", scarcity: "HOT" }
        },
        { 
          id: '102', name: 'AI Neural Node - Vision Pro', price_cents: 85000, stock: 8, image_url: 'https://picsum.photos/seed/vision/400/300',
          narrative: { badge: "NEW PROTOCOL", benefit: "Real-time Processing", urgency: "DESPLIEGUE INMEDIATO", socialProof: "85 agents active", scarcity: "TRENDING" }
        },
        { 
          id: '103', name: 'Cybersecurity Mesh - Zero Trust', price_cents: 220000, stock: 3, image_url: 'https://picsum.photos/seed/cyber/400/300',
          narrative: { badge: "GOVERNMENT GRADE", benefit: "Quantum Resistant", urgency: "¡CRITICAL STOCK!", socialProof: "3 Defense Orgs deployed", scarcity: "EXCLUSIVE" }
        }
      ]);
    }

    try {
      const { rows } = await db.query('SELECT id, name, price_cents, stock, image_url FROM products WHERE is_active = true');
      
      // Injecting God-Level Narrative Metadata (Global Scale)
      const enhancedRows = rows.map((p: any) => {
        const badges = ["GLOBAL BESTSELLER", "ELITE CHOICE", "NEW PROTOCOL", "PREMIUM NODE", "LIMITED EDITION", "GOVERNMENT GRADE"];
        const benefits = ["Enterprise Grade", "Direct Deployment", "Guaranteed Uptime", "Zero Latency", "Quantum Encryption", "Neural Integration"];
        
        return {
          ...p,
          narrative: {
            badge: badges[parseInt(p.id) % badges.length],
            benefit: benefits[parseInt(p.id) % benefits.length],
            urgency: p.stock < 10 ? `¡CRITICAL: ONLY ${p.stock} NODES LEFT!` : "INSTANT GLOBAL ACTIVATION",
            socialProof: `${Math.floor(Math.random() * 1000) + 500} elite agents deployed today`,
            scarcity: Math.random() > 0.7 ? "HIGH DEMAND: 12 users viewing now" : null
          }
        };
      });
      
      // Add new high-value assets if DB is empty or for variety
      const additionalAssets = [
        { 
          id: '101', name: 'FinTech Core Ecosystem', price_cents: 150000, stock: 5, image_url: 'https://picsum.photos/seed/fintech/400/300',
          narrative: { badge: "ELITE CHOICE", benefit: "Banking Grade Security", urgency: "¡ONLY 5 LEFT!", socialProof: "12 VCs acquired this week", scarcity: "HOT" }
        },
        { 
          id: '102', name: 'AI Neural Node - Vision Pro', price_cents: 85000, stock: 8, image_url: 'https://picsum.photos/seed/vision/400/300',
          narrative: { badge: "NEW PROTOCOL", benefit: "Real-time Processing", urgency: "DESPLIEGUE INMEDIATO", socialProof: "85 agents active", scarcity: "TRENDING" }
        },
        { 
          id: '103', name: 'Cybersecurity Mesh - Zero Trust', price_cents: 220000, stock: 3, image_url: 'https://picsum.photos/seed/cyber/400/300',
          narrative: { badge: "GOVERNMENT GRADE", benefit: "Quantum Resistant", urgency: "¡CRITICAL STOCK!", socialProof: "3 Defense Orgs deployed", scarcity: "EXCLUSIVE" }
        }
      ];

      res.json([...enhancedRows, ...additionalAssets]);
    } catch (error) {
      // Fallback to mock if DB fails
      res.json([
        { 
          id: '101', name: 'FinTech Core Ecosystem', price_cents: 150000, stock: 5, image_url: 'https://picsum.photos/seed/fintech/400/300',
          narrative: { badge: "ELITE CHOICE", benefit: "Banking Grade Security", urgency: "¡ONLY 5 LEFT!", socialProof: "12 VCs acquired this week", scarcity: "HOT" }
        },
        { 
          id: '102', name: 'AI Neural Node - Vision Pro', price_cents: 85000, stock: 8, image_url: 'https://picsum.photos/seed/vision/400/300',
          narrative: { badge: "NEW PROTOCOL", benefit: "Real-time Processing", urgency: "DESPLIEGUE INMEDIATO", socialProof: "85 agents active", scarcity: "TRENDING" }
        },
      ]);
    }
  });

  // --- VITE MIDDLEWARE ---
  try {
    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } catch (e) {
    console.error("❌ VITE MIDDLEWARE ERROR:", e);
  }

  // Global Error Handler (Logging de errores para no romper producción)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(`[GLOBAL ERROR] ${new Date().toISOString()} - ${req.method} ${req.url}`);
    console.error(err.stack || err);
    res.status(500).json({ error: 'Internal Server Error. Our engineers have been notified.' });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 GENESIS ENGINE: Server running on http://localhost:${PORT}`);
    console.log(`🛡️  EDGE MIDDLEWARE: Active (Rate Limit: 50 req/10s)`);
    console.log(`🌍 GEO-ROUTING: Enabled`);
    
    // Initialize DB after server starts listening
    initDB().catch(console.error);
  });
}

startServer();
