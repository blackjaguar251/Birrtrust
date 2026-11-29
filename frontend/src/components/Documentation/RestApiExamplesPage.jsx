import React, { useState } from 'react';
import Brand from '../Brand/Brand.jsx';
import { API_BASE } from '../../config/api.js';
import '../../styles/Documentation.css';

const curlExample = `curl -X POST "${API_BASE}/api/v1/verify" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: $BIRRTRUST_API_KEY" \\
  -d '{
    "transactionLink": "https://mbreciept.cbe.com.et/v2-hfHCxOlp094j3zj92BbK"
  }'`;

const javascriptExample = `const response = await fetch("${API_BASE}/api/v1/verify", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.BIRRTRUST_API_KEY
  },
  body: JSON.stringify({
    transactionLink: "https://mbreciept.cbe.com.et/v2-hfHCxOlp094j3zj92BbK"
  })
});

const result = await response.json();
console.log(result);`;

const pythonExample = `import os
import requests

response = requests.post(
    "${API_BASE}/api/v1/verify",
    headers={"x-api-key": os.environ["BIRRTRUST_API_KEY"]},
    json={
        "transactionLink": "https://mbreciept.cbe.com.et/v2-hfHCxOlp094j3zj92BbK"
    },
)

result = response.json()
print(result)`;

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

function CodeBlock({ label, code, onCopy }) {
  return <div className="docs-code"><div className="docs-code__bar"><span>{label}</span><button type="button" onClick={onCopy}>Copy code</button></div><pre><code>{code}</code></pre></div>;
}

export default function RestApiExamplesPage() {
  const [copyNotice, setCopyNotice] = useState('');

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopyNotice('Copied to clipboard');
    } catch {
      setCopyNotice('Clipboard unavailable — select and copy the code');
    }
    window.setTimeout(() => setCopyNotice(''), 1800);
  }

  return <div className="docs-page">
    <header className="docs-nav"><div className="docs-shell docs-nav__inner"><Brand /><a className="docs-nav__back" href="/">← Back to BirrTrust</a></div></header>
    <main>
      <section className="docs-hero"><div className="docs-shell"><span className="docs-kicker">DEVELOPER CENTER · REST API</span><h1>Requests that<br /><em>just work.</em></h1><p>Ready-to-copy examples for sending a CBE receipt link and receiving normalized payment details.</p><div className="docs-hero__meta"><span><i /> POST /api/v1/verify</span><b>JSON</b><span>API key required</span></div></div></section>
      <section className="docs-layout docs-shell docs-examples-layout">
        <aside className="docs-sidebar"><span>EXAMPLES</span><a href="#curl">cURL</a><a href="#javascript">Node.js</a><a href="#python">Python</a><a href="#response">Response</a></aside>
        <article className="docs-content">
          <div className="docs-callout"><strong>API base URL</strong><code>{API_BASE}</code></div>
          <section id="curl"><span className="docs-section-no">01 / TERMINAL</span><h2>cURL</h2><p>Set <code>BIRRTRUST_API_KEY</code> in your shell, then paste the command. The key is sent in the <code>x-api-key</code> header.</p><CodeBlock label="Shell" code={curlExample} onCopy={() => copyCode(curlExample)} /></section>
          <section id="javascript"><span className="docs-section-no">02 / NODE.JS</span><h2>JavaScript</h2><p>Use the built-in <code>fetch</code> API on Node.js 18 or later. Read credentials from the server environment.</p><CodeBlock label="JavaScript · fetch" code={javascriptExample} onCopy={() => copyCode(javascriptExample)} /></section>
          <section id="python"><span className="docs-section-no">03 / PYTHON</span><h2>Python</h2><p>Install the HTTP client with <code>pip install requests</code>, then run this example with your API key set in the environment.</p><CodeBlock label="Python · requests" code={pythonExample} onCopy={() => copyCode(pythonExample)} /></section>
          <section id="response"><span className="docs-section-no">04 / SUCCESS RESPONSE</span><h2>What comes back</h2><p>A successful verification returns transaction details in a consistent JSON structure.</p><CodeBlock label="200 · application/json" code={responseExample} onCopy={() => copyCode(responseExample)} /></section>
          <div className="docs-footer-card"><div><span className="docs-kicker">WANT THE FULL API CONTRACT?</span><h2>Open API Documentation.</h2><p>See authentication, supported inputs, errors, and every endpoint.</p></div><a href="/docs">Read documentation ↗</a></div>
          {copyNotice && <div className="docs-toast" role="status">{copyNotice}</div>}
        </article>
      </section>
    </main>
  </div>;
}
