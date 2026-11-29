import React, { useState } from 'react';
import Brand from '../Brand/Brand.jsx';
import { API_BASE } from '../../config/api.js';
import '../../styles/Documentation.css';

const responseExample = `{
  "success": true,
  "source": "mbreciept.cbe.com.et",
  "format": "json",
  "sender": "Hiwot Tadese Alemu",
  "senderAccountLast4": "1378",
  "receiver": "Elena Kebede Tesfaye",
  "amount": 479,
  "currency": "ETB",
  "time": "2026-11-26T12:00:00Z",
  "reference": "FT26550GV9W7",
  "providerStatus": "COMPLETED",
  "message": "Receipt details found."
}`;

const curlExample = `curl -X POST ${API_BASE}/api/v1/verify \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: bt_live_your_key_here" \\
  -d '{"transactionLink":"https://mbreciept.cbe.com.et/v2-hfHCxOlp094j3zj92BbK"}'`;

const javascriptExample = `const response = await fetch(
  "${API_BASE}/api/v1/verify",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.BIRRTRUST_API_KEY
    },
    body: JSON.stringify({
      transactionLink: receiptLink
    })
  }
);

const result = await response.json();`;

const pythonExample = `import requests

response = requests.post(
    "${API_BASE}/api/v1/verify",
    headers={"x-api-key": "bt_live_your_key_here"},
    json={"transactionLink": receipt_link},
)
result = response.json()`;

function CodeBlock({ children, label = 'JSON', onCopy }) {
  return <div className="docs-code"><div className="docs-code__bar"><span>{label}</span>{onCopy && <button type="button" onClick={onCopy}>Copy</button>}</div><pre>{children}</pre></div>;
}

export default function DocumentationPage({ mode = 'docs' }) {
  const [copied, setCopied] = useState('');
  const restMode = mode === 'rest';

  async function copy(value, label) {
    try { await navigator.clipboard.writeText(value); setCopied(label); window.setTimeout(() => setCopied(''), 1600); } catch { setCopied('Select and copy'); }
  }

  return <div className="docs-page">
    <header className="docs-nav"><div className="docs-shell docs-nav__inner"><Brand /><a className="docs-nav__back" href="/">← Back to BirrTrust</a></div></header>
    <main>
      <section className="docs-hero"><div className="docs-shell"><span className="docs-kicker">DEVELOPER CENTER</span><h1>{restMode ? <>REST API<br /><em>examples.</em></> : <>Build on<br /><em>payment truth.</em></>}</h1><p>{restMode ? 'Copy a working request, change the receipt link, and ship your first verification call.' : 'One authenticated request turns a CBE receipt link into a clear, dependable payment result.'}</p><div className="docs-hero__meta"><span><i /> API operational</span><b>v1</b><span>JSON responses</span></div></div></section>
      <section className="docs-layout docs-shell">
        <aside className="docs-sidebar"><span>ON THIS PAGE</span><a href="#quickstart">Quickstart</a><a href="#authentication">Authentication</a><a href="#verify">Verify a receipt</a><a href="#response">Response</a><a href="#errors">Errors</a><a href="#endpoints">Endpoints</a></aside>
        <article className="docs-content">
          <div className="docs-callout"><strong>Base URL</strong><code>{API_BASE}</code><span>All API responses are JSON.</span></div>
          <section id="quickstart"><span className="docs-section-no">01</span><h2>From receipt to answer.</h2><p>Send the complete CBE receipt URL in <code>transactionLink</code>. BirrTrust validates the host, extracts the transaction ID, reads the provider response, and returns normalized payment details.</p><CodeBlock label="POST · /api/v1/verify" onCopy={() => copy(curlExample, 'curl')}>{curlExample}</CodeBlock></section>
          <section id="authentication"><span className="docs-section-no">02</span><h2>One key. One header.</h2><p>Create an API key in your workspace and send it on every authenticated verification request. Keep it server-side and never expose it in browser code or a public repository.</p><div className="docs-detail-grid"><div><b>Header</b><code>x-api-key</code></div><div><b>Value</b><code>bt_live_your_key_here</code></div><div><b>Content type</b><code>application/json</code></div></div></section>
          <section id="verify"><span className="docs-section-no">03</span><h2>Verify a receipt.</h2><p>The unified verification endpoint accepts a CBE receipt link or a transaction ID beginning with <code>v2-</code>. A full link is recommended because it is easy to trace and copy from a receipt.</p><div className="docs-endpoint"><span>POST</span><code>/api/v1/verify</code><small>Requires x-api-key</small></div><CodeBlock label="JavaScript" onCopy={() => copy(javascriptExample, 'javascript')}>{javascriptExample}</CodeBlock><CodeBlock label="Python" onCopy={() => copy(pythonExample, 'python')}>{pythonExample}</CodeBlock></section>
          <section id="response"><span className="docs-section-no">04</span><h2>A response your product can trust.</h2><p>Successful responses normalize the provider’s receipt into stable fields. Account numbers are intentionally reduced to their final four digits.</p><CodeBlock label="200 · application/json" onCopy={() => copy(responseExample, 'response')}>{responseExample}</CodeBlock></section>
          <section id="errors"><span className="docs-section-no">05</span><h2>Useful errors, not mysteries.</h2><div className="docs-error-list"><div><strong>400</strong><span>Invalid link, unsupported input, or missing receipt data.</span></div><div><strong>401</strong><span>Missing or invalid <code>x-api-key</code>.</span></div><div><strong>404</strong><span>The provider returned no transaction details for this ID.</span></div><div><strong>502 / 504</strong><span>The receipt provider could not be reached or took too long to respond.</span></div></div></section>
          <section id="endpoints"><span className="docs-section-no">06</span><h2>The small surface area.</h2><div className="docs-endpoint-list"><div><span>GET</span><code>/api/v1</code><p>API metadata and available endpoints.</p></div><div><span>GET</span><code>/api/v1/banks</code><p>List supported bank and wallet providers.</p></div><div><span>POST</span><code>/api/v1/verify</code><p>Authenticated receipt verification.</p></div><div><span>POST</span><code>/api/v1/verify-link</code><p>Public receipt-link lookup for the demo flow.</p></div></div></section>
          <div className="docs-footer-card"><div><span className="docs-kicker">READY WHEN YOU ARE</span><h2>Make your first check.</h2><p>Generate a key, send one receipt link, and let your product handle the answer.</p></div><a href="/login">Open workspace ↗</a></div>
          {copied && <div className="docs-toast" role="status">{copied === 'Select and copy' ? copied : 'Copied to clipboard'}</div>}
        </article>
      </section>
    </main>
  </div>;
}
