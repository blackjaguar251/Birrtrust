import express from 'express';
import { parseReceipt } from './receiptParser.js';
import { parseRequest } from './requestParser.js';
import { supportedBanks } from './supportedBanks.js';
import { authenticateApiKey } from './apiKeyRoutes.js';
import { verifyReceiptLink } from './linkVerifier.js';

export function registerVerificationRoutes(app) {
  app.get('/api/v1', (_request, response) => response.json({ name: 'BirrTrust Receipt Verification API', version: '1.0', endpoints: { verify: 'POST /api/v1/verify', supportedBanks: 'GET /api/v1/banks' }, authentication: 'x-api-key header' }));
  app.get('/api/v1/banks', (_request, response) => response.json({ banks: supportedBanks.map(({ code, name }) => ({ code, name })) }));

  async function verifyLink(request, response) {
    try {
      const value = request.body?.transactionLink ?? request.body?.transactionId ?? request.body?.link;
      const result = await verifyReceiptLink(value);
      return response.json(result);
    } catch (error) {
      return response.status(error.status || 500).json({ success: false, message: error.message || 'Unable to verify this CBE transaction.' });
    }
  }

  app.post('/api/v1/verify-link', async (request, response) => {
    try {
      const result = await verifyReceiptLink(request.body?.transactionId);
      return response.json(result);
    } catch (error) {
      return response.status(error.status || 500).json({ success: false, message: error.message || 'Unable to read this receipt link.' });
    }
  });

  // Kept as a compatibility alias. New integrations use the unified /verify endpoint.
  app.post('/api/v1/verify/cbe-link', authenticateApiKey, verifyLink);

  app.post('/api/v1/verify', authenticateApiKey, express.raw({ type: ['multipart/form-data', 'application/pdf', 'image/*'], limit: '15mb' }), async (request, response) => {
    try {
      const { fields, file } = parseRequest(request);
      const transactionLink = fields.transactionLink ?? fields.transactionId ?? fields.link;
      if (transactionLink !== undefined) return await verifyLink({ body: { transactionLink } }, response);
      if (!fields.text && !fields.reference && !file) return response.status(400).json({ success: false, message: 'Send receipt text, a transaction reference, or an image/PDF receipt.' });
      if (file && !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.mimeType)) return response.status(415).json({ success: false, message: 'Only PDF, JPEG, PNG, and WebP receipts are supported.' });
      const result = parseReceipt({ text: fields.text, reference: fields.reference, file });
      return response.json({ success: true, ...result });
    } catch (error) {
      console.error('Receipt verification failed:', error);
      return response.status(400).json({ success: false, message: 'The receipt could not be processed.' });
    }
  });
}
