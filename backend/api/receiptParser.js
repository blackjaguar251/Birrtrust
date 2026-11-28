import { detectBank } from './supportedBanks.js';

function firstMatch(text, expressions) {
  for (const expression of expressions) {
    const match = text.match(expression);
    if (match?.[1]) return match[1].trim();
  }
  return null;
}

function extractPdfText(buffer) {
  // Many generated PDFs keep receipt labels as readable strings. This extracts
  // those strings without tying the API to a bank-specific PDF format.
  return buffer.toString('latin1').replace(/[()]/g, ' ').replace(/\\[nrt]/g, ' ').replace(/[^\x20-\x7E\n]/g, ' ');
}

export function parseReceipt({ text = '', reference = '', file = null }) {
  let sourceText = `${text} ${reference}`.trim();
  const extraction = { source: file ? file.mimeType : 'text', status: 'complete' };

  if (file?.buffer) {
    if (file.mimeType === 'application/pdf') sourceText = `${sourceText} ${extractPdfText(file.buffer)}`.trim();
    if (file.mimeType.startsWith('image/')) extraction.status = 'image_received';
  }

  const normalizedText = sourceText.replace(/\s+/g, ' ').trim();
  const bank = detectBank(normalizedText);
  const transactionId = firstMatch(normalizedText, [
    /(?:transaction\s*(?:id|no|number)|tx\s*id|reference|ref(?:erence)?\s*no)\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{5,})/i,
    /\b(FT[A-Z0-9]{6,})\b/i,
  ]);
  const amountValue = firstMatch(normalizedText, [
    /(?:amount|paid|payment|total)\s*[:=-]?\s*(?:ETB|Birr)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i,
    /([0-9][0-9,]*(?:\.\d{1,2})?)\s*(?:ETB|Birr)\b/i,
  ]);
  const date = firstMatch(normalizedText, [
    /(?:date|วันที่|time)\s*[:=-]?\s*([0-9]{4}[-/]\d{1,2}[-/]\d{1,2}(?:\s+[0-9:]+)?)/i,
    /\b(\d{1,2}[-/]\d{1,2}[-/]\d{4})\b/,
  ]);
  const sender = firstMatch(normalizedText, [/(?:from|payer|sender)\s*[:=-]?\s*([^,;|]+)/i]);
  const recipient = firstMatch(normalizedText, [/(?:to|payee|receiver|recipient)\s*[:=-]?\s*([^,;|]+)/i]);
  const amount = amountValue ? Number(amountValue.replace(/,/g, '')) : null;
  const checks = [
    { name: 'supported_provider', passed: Boolean(bank), message: bank ? `${bank.name} detected automatically.` : 'No supported bank or wallet was detected.' },
    { name: 'transaction_reference', passed: Boolean(transactionId), message: transactionId ? 'Transaction reference found.' : 'Transaction reference is missing.' },
    { name: 'amount', passed: Number.isFinite(amount) && amount > 0, message: amount ? 'Payment amount found.' : 'Payment amount is missing.' },
  ];
  const passedChecks = checks.filter((check) => check.passed).length;
  const valid = passedChecks === checks.length;
  const status = valid ? 'verified' : bank || extraction.status === 'image_received' ? 'needs_review' : 'unsupported';

  return {
    valid,
    status,
    bank: bank ? { code: bank.code, name: bank.name } : null,
    transaction: { id: transactionId, amount, currency: amount ? 'ETB' : null, date, sender, recipient },
    confidence: Number((passedChecks / checks.length).toFixed(2)),
    checks,
    extraction,
    message: valid ? 'The receipt passed the available format and provider checks.' : 'The receipt needs more information or manual review.',
  };
}
