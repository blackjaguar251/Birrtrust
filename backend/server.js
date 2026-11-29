import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db.js';
import { ensureAdminAccount, registerAuthRoutes } from './auth.js';
import { registerVerificationRoutes } from './api/verifyRoutes.js';
import { registerApiKeyRoutes } from './api/apiKeyRoutes.js';
import { registerAdminRoutes } from './api/adminRoutes.js';

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', message: 'Backend connected' });
});
registerAuthRoutes(app);
registerApiKeyRoutes(app);
registerAdminRoutes(app);
registerVerificationRoutes(app);

initializeDatabase()
  .then(ensureAdminAccount)
  .then(() => app.listen(port, () => console.log(`Verify API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Database initialization failed:', error.message);
    process.exitCode = 1;
  });
