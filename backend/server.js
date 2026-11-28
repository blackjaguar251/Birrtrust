import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeDatabase } from './db.js';
import { registerAuthRoutes } from './auth.js';
import { registerVerificationRoutes } from './api/verifyRoutes.js';
import { registerApiKeyRoutes } from './api/apiKeyRoutes.js';

const app = express();
const port = Number(process.env.PORT) || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, '../frontend/dist');

app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', message: 'Backend connected' });
});
registerAuthRoutes(app);
registerApiKeyRoutes(app);
registerVerificationRoutes(app);

// Serve the production frontend from the same port as the API.
app.use(express.static(frontendDist));
app.get('*splat', (_request, response) => {
  response.sendFile(path.join(frontendDist, 'index.html'));
});

initializeDatabase()
  .then(() => app.listen(port, () => console.log(`Verify API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Database initialization failed:', error.message);
    process.exitCode = 1;
  });
