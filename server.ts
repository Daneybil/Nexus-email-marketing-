import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // --- API ROUTES ---

  // 1. Email Scraper Route
  app.post('/api/scrape', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const bodyText = $('body').text();
      
      // Regex for finding emails
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const foundEmails: string[] = bodyText.match(emailRegex) || [];
      
      // Also check mailto links
      $('a[href^="mailto:"]').each((_, el) => {
        const mailto = $(el).attr('href')?.replace('mailto:', '');
        if (mailto) foundEmails.push(mailto);
      });

      const uniqueEmails = Array.from(new Set(foundEmails.map(e => e.toLowerCase())));
      
      res.json({ emails: uniqueEmails });
    } catch (error: any) {
      console.error('Scraping error:', error.message);
      res.status(500).json({ error: `Failed to scrape website: ${error.message}` });
    }
  });

  // 2. Email Sending Route
  app.post('/api/send', async (req, res) => {
    const { recipients, subject, html, providerConfig } = req.body;

    if (!recipients || !recipients.length) {
      return res.status(400).json({ error: 'No recipients provided' });
    }

    // In a real production app, you'd use environment variables.
    // Here we allow dynamic config for demo purposes, but fallback to env.
    const transporter = nodemailer.createTransport({
      host: providerConfig?.host || process.env.SMTP_HOST,
      port: providerConfig?.port || Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: providerConfig?.user || process.env.SMTP_USER,
        pass: providerConfig?.pass || process.env.SMTP_PASS,
      },
    });

    const results = { success: 0, failed: 0, errors: [] as string[] };

    // Batch sending logic (simplified for demo)
    // For millions of emails, you'd use a queue system like BullMQ or Celery.
    for (const email of recipients) {
      try {
        await transporter.sendMail({
          from: process.env.FROM_EMAIL || '"Nexus Marketing" <noreply@nexus.com>',
          to: email,
          subject,
          html,
        });
        results.success++;
      } catch (err: any) {
        results.failed++;
        results.errors.push(`${email}: ${err.message}`);
      }
    }

    res.json(results);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexus Server running on http://localhost:${PORT}`);
  });
}

startServer();
