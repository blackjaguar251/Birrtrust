import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CBE_RECEIPT_HOST = 'mbreciept.cbe.com.et';
const CBE_API_HOST = 'Mb.cbe.com.et';

function clean(value) {
  return value?.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<\/(?:td|th|tr|div|p|br|li)>/gi, ' | ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"').replace(/\s*\|\s*/g, ' | ').replace(/\s+/g, ' ').trim() || null;
}

function extractPdfText(buffer) {
  return buffer.toString('latin1')
    .replace(/[()]/g, ' ')
    .replace(/\\[nrt]/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findValue(text, labels) {
  const labelPattern = labels.join('|');
  const segments = text.split('|').map((segment) => segment.trim()).filter(Boolean);
  const labelRegex = new RegExp(`^(?:${labelPattern})\\s*[:#-]?\\s*(.+)$`, 'i');
  for (const segment of segments) {
    const direct = segment.match(labelRegex);
    if (direct?.[1]) return direct[1].trim();
  }
  const match = text.match(new RegExp(`(?:${labelPattern})\\s*[:#-]?\\s*([^|]{2,100}?)(?=\\s+(?:${labelPattern}|amount|date|time|transaction|reference|receiver|recipient|sender|payer)\\b|$)`, 'i'));
  return match?.[1]?.trim() || null;
}

function findAmount(text) {
  const match = text.match(/(?:amount|total|paid|payment)\s*[:#-]?\s*(?:ETB|Birr)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)|([0-9][0-9,]*(?:\.\d{1,2})?)\s*(?:ETB|Birr)\b/i);
  const value = match?.[1] || match?.[2];
  return value ? Number(value.replace(/,/g, '')) : null;
}

function parseReceiptPayload(payload, contentType) {
  if (contentType.includes('json')) {
    const flat = JSON.stringify(payload).replace(/[{}[\]"]/g, ' ');
    return parseReceiptText(flat);
  }
  return parseReceiptText(clean(payload));
}

function parseReceiptText(text) {
  const source = text || '';
  const sender = findValue(source, ['sender(?: name)?', 'payer(?: name)?', 'from']);
  const receiver = findValue(source, ['receiver(?: name)?', 'recipient(?: name)?', 'payee', 'to']);
  const senderAccount = findValue(source, ['sender account', 'payer account', 'from account', 'debit account']);
  const receiverAccount = findValue(source, ['receiver account', 'recipient account', 'to account', 'credit account']);
  const amount = findAmount(source);
  const time = findValue(source, ['transaction date', 'transaction time', 'date', 'time', 'paid at']);
  const reference = findValue(source, ['transaction id', 'transaction reference', 'reference', 'receipt no']);
  return {
    sender,
    senderAccountLast4: senderAccount ? senderAccount.replace(/\D/g, '').slice(-4) || null : null,
    receiver,
    amount,
    currency: amount ? 'ETB' : null,
    time,
    reference,
  };
}

function parseCbeTransaction(transaction) {
  const amount = Number(String(transaction.debitAmount || transaction.amountDebited || '').replace(/,/g, '')) || null;
  return {
    sender: transaction.debitAccountHolder || null,
    senderAccountLast4: transaction.debitAccountNo?.replace(/\D/g, '').slice(-4) || null,
    receiver: transaction.creditAccountHolder || null,
    amount,
    currency: transaction.debitCurrency || transaction.currency || (amount ? 'ETB' : null),
    time: transaction.dateTimes?.[0] || transaction.authDate || transaction.processingDate || null,
    reference: transaction.id || transaction.debitTheirRef || null,
    providerStatus: transaction.status || null,
  };
}

async function fetchThroughProxy(url, proxy, extraHeaders = {}) {
  const marker = '__BIRRTRUST_RESPONSE__';
  const headerArgs = Object.entries(extraHeaders).flatMap(([name, value]) => ['-H', `${name}: ${value}`]);
  const accept = extraHeaders.Accept || 'text/html,application/xhtml+xml,application/json,application/pdf;q=0.9,*/*;q=0.8';
  const remainingHeaders = Object.entries(extraHeaders).filter(([name]) => name.toLowerCase() !== 'accept').flatMap(([name, value]) => ['-H', `${name}: ${value}`]);
  const { stdout } = await execFileAsync('curl.exe', ['-L', '--silent', '--show-error', '--max-time', '30', '-x', proxy, '-A', 'Mozilla/5.0 (compatible; BirrTrustReceiptVerifier/1.0)', '-H', `Accept: ${accept}`, ...remainingHeaders, '--write-out', `\\n${marker}:%{http_code}:%{content_type}`, url], { maxBuffer: 6 * 1024 * 1024, windowsHide: true });
  const markerIndex = stdout.lastIndexOf(marker);
  if (markerIndex < 0) throw new Error('The proxy returned an unreadable response.');
  const body = stdout.slice(0, markerIndex);
  const [, status, contentType] = stdout.slice(markerIndex).trim().split(':');
  return { ok: Number(status) >= 200 && Number(status) < 400, status: Number(status), contentType: contentType || 'text/html', buffer: Buffer.from(body, 'utf8') };
}

export async function verifyReceiptLink(value) {
  let transactionId = typeof value === 'string' ? value.trim() : '';
  if (/^https?:\/\//i.test(transactionId)) {
    let receiptUrl;
    try { receiptUrl = new URL(transactionId); }
    catch { throw Object.assign(new Error('Enter a valid CBE transaction link.'), { status: 400 }); }
    if (receiptUrl.protocol !== 'https:' || receiptUrl.hostname.toLowerCase() !== CBE_RECEIPT_HOST || receiptUrl.port || receiptUrl.username || receiptUrl.password) {
      throw Object.assign(new Error(`Use a receipt link from https://${CBE_RECEIPT_HOST}/.`), { status: 400 });
    }
    const pathParts = receiptUrl.pathname.split('/').filter(Boolean);
    if (pathParts.length !== 1) throw Object.assign(new Error('The CBE receipt link must contain one transaction ID.'), { status: 400 });
    try { transactionId = decodeURIComponent(pathParts[0]); }
    catch { throw Object.assign(new Error('The CBE transaction link contains an invalid ID.'), { status: 400 }); }
  }
  if (!/^v2-[A-Za-z0-9_-]{8,120}$/.test(transactionId)) throw Object.assign(new Error('Enter a CBE transaction link or an ID beginning with v2-.'), { status: 400 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const proxy = process.env.RECEIPT_PROXY_URL;
    const targetUrl = `https://${CBE_API_HOST}/api/v1/transactions/public/transaction-detail/${encodeURIComponent(transactionId)}`;
    const requestHeaders = { Accept: 'application/json', 'X-App-ID': 'd1292e42-7400-49de-a2d3-9731caa4c819', 'X-App-Version': '0a01980b-9859-1369-8198-59f403820000' };
    const proxied = proxy ? await fetchThroughProxy(targetUrl, proxy, requestHeaders) : null;
    const response = proxied || await fetch(targetUrl, { signal: controller.signal, redirect: 'follow', headers: { Accept: 'text/html,application/xhtml+xml,application/json,application/pdf;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', ...requestHeaders } }).then(async (result) => ({ ok: result.ok, status: result.status, contentType: result.headers.get('content-type') || 'text/html', buffer: Buffer.from(await result.arrayBuffer()) }));
    if (!response.ok) throw Object.assign(new Error(`Receipt provider returned ${response.status}.`), { status: 502 });
    const contentType = response.contentType;
    const responseBuffer = response.buffer;
    if (responseBuffer.length > 2_000_000) throw Object.assign(new Error('Receipt response is too large.'), { status: 413 });
    const isPdf = contentType.includes('pdf') || responseBuffer.subarray(0, 4).toString() === '%PDF';
    const body = isPdf ? extractPdfText(responseBuffer) : responseBuffer.toString('utf8');
    const payload = contentType.includes('json') ? JSON.parse(body) : null;
    if (!payload || typeof payload !== 'object' || payload.type === '/problem-with-message') throw Object.assign(new Error(payload?.detail || 'CBE did not return transaction details for this ID.'), { status: 404 });
    const details = parseCbeTransaction(payload);
    return { success: true, source: CBE_RECEIPT_HOST, format: 'json', ...details, message: details.amount && (details.sender || details.receiver) ? 'Receipt details found.' : 'Receipt opened, but some details need manual review.' };
  } catch (error) {
    if (error.name === 'AbortError') throw Object.assign(new Error('The receipt provider took too long to respond.'), { status: 504 });
    if (error.message === 'fetch failed') throw Object.assign(new Error('The receipt opens in your browser, but the backend server cannot reach the provider. Check the backend machine DNS, internet connection, or proxy settings.'), { status: 502 });
    throw error;
  } finally { clearTimeout(timeout); }
}
