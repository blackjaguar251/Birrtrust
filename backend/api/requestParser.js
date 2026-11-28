function parseMultipart(buffer, contentType) {
  const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i)?.[1] || contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i)?.[2];
  if (!boundary) return { fields: {}, file: null };
  const marker = Buffer.from(`--${boundary}`);
  const fields = {};
  let file = null;
  let cursor = 0;
  while (cursor < buffer.length) {
    const start = buffer.indexOf(marker, cursor);
    if (start < 0) break;
    const headerStart = start + marker.length + 2;
    const headerEnd = buffer.indexOf(Buffer.from('\r\n\r\n'), headerStart);
    if (headerEnd < 0) break;
    const headers = buffer.subarray(headerStart, headerEnd).toString('utf8');
    const bodyStart = headerEnd + 4;
    const bodyEnd = buffer.indexOf(marker, bodyStart) - 2;
    if (bodyEnd < bodyStart) break;
    const disposition = headers.match(/name="([^"]+)"/i)?.[1];
    const filename = headers.match(/filename="([^"]*)"/i)?.[1];
    const mimeType = headers.match(/Content-Type:\s*([^\r\n]+)/i)?.[1]?.trim() || 'application/octet-stream';
    const part = buffer.subarray(bodyStart, bodyEnd);
    if (filename) file = { filename, mimeType, buffer: part };
    else if (disposition) fields[disposition] = part.toString('utf8');
    cursor = bodyEnd + 2;
  }
  return { fields, file };
}

export function parseRequest(request) {
  const contentType = request.headers['content-type'] || '';
  if (contentType.startsWith('multipart/form-data')) return parseMultipart(request.body, contentType);
  if (contentType === 'application/pdf' || contentType.startsWith('image/')) {
    return { fields: {}, file: { filename: 'receipt', mimeType: contentType, buffer: request.body } };
  }
  const body = request.body || {};
  let file = null;
  if (body.file?.base64 && body.file.mimeType) file = { filename: body.file.filename || 'receipt', mimeType: body.file.mimeType, buffer: Buffer.from(body.file.base64, 'base64') };
  return { fields: body, file };
}
