import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import secondOpinionHandler from '../api/second-opinion.js';
import followUpHandler from '../api/follow-up.js';
import knowledgeVersionHandler from '../api/knowledge-version.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const distDir = join(rootDir, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '6mb' }));

app.post('/api/second-opinion', secondOpinionHandler);
app.post('/api/follow-up', followUpHandler);
app.get('/api/knowledge-version', knowledgeVersionHandler);

if (process.env.NODE_ENV === 'production' && existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      setHeaders(res, filePath) {
        if (filePath.endsWith('.wasm')) {
          res.setHeader('Content-Type', 'application/wasm');
        }
      },
    })
  );

  app.get('*', (_req, res) => {
    res.sendFile(join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`KisanDrishti API server running at http://localhost:${PORT}`);
});
