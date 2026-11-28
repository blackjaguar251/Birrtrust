# Receipt verification API

Base URL: `http://localhost:3001`

## Verify a CBE receipt link

Send one authenticated request. The API key goes in the `x-api-key` header; pass the CBE transaction link in the JSON body:

```http
POST /api/v1/verify
Content-Type: application/json
x-api-key: bt_live_your_key_here
```

```json
{
  "transactionLink": "https://mbreciept.cbe.com.et/v2-hfHCxOlp094j3zj92BbK"
}
```

The API only accepts links from the fixed CBE receipt host. It extracts the `v2-...` transaction ID and fetches the transaction details on the server. You may also pass the ID alone in `transactionId`.

A successful response includes `success`, `sender`, `senderAccountLast4`, `receiver`, `amount`, `currency`, `time`, `reference`, and `message`. Provider errors are returned as JSON with an appropriate HTTP status.

## Verify receipt text or a file

The same authenticated `POST /api/v1/verify` endpoint also accepts JSON with `text` or `reference`, multipart form data with a `receipt` file, or a raw PDF/image body. Supported uploads are PDF, JPEG, PNG, and WebP. The current image handling acknowledges the upload but does not perform OCR.

## Other endpoints

- `GET /api/health` checks backend health.
- `GET /api/v1/banks` returns supported providers.
- `GET /api/v1` returns API metadata.
