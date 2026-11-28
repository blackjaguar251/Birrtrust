import React, { useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/ApiSection.css';

const examples = {
  curl: [
    'curl -X POST https://api.birrtrust.et/v1/checks',
    '  -H "Authorization: Bearer $VERIFY_API_KEY"',
    '  -H "Content-Type: application/json"',
    '  -d \'{"provider":"telebirr","reference":"TXN-12345678"}\'',
  ].join('\n'),
  javascript: [
    'const check = await fetch("https://api.birrtrust.et/v1/checks", {',
    '  method: "POST",',
    '  headers: {',
    '    Authorization: `Bearer ${process.env.VERIFY_API_KEY}`,',
    '    "Content-Type": "application/json"',
    '  },',
    '  body: JSON.stringify({ provider: "telebirr", reference: "TXN-12345678" })',
    '});',
  ].join('\n'),
};

export default function ApiSection() {
  const [tab, setTab] = useState('curl');
  const [copied, setCopied] = useState(false);

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(examples[tab]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="api-section section" id="developers">
      <div className="api-section__inner shell">
        <div className="api-copy">
          <span className="section-kicker section-kicker--light">FOR THE BUILDERS</span>
          <h2>Build once.<br /><span>Verify everywhere.</span></h2>
          <p>Explore an illustrative integration flow for bringing payment receipt checks into a business workflow.</p>
          <div className="api-points">
            <div>
              <span><Icon name="code" size={17} /></span>
              <p><b>Simple to integrate</b><small>Designed for familiar HTTP workflows.</small></p>
            </div>
            <div>
              <span><Icon name="lock" size={17} /></span>
              <p><b>Keep keys on your server</b><small>Never expose credentials in a browser.</small></p>
            </div>
          </div>
          <a className="button button--light" href="#contact">Talk to us about the API <Icon name="arrow" size={17} /></a>
        </div>

        <div className="api-window">
          <div className="api-window__top">
            <div className="window-dots"><i /><i /><i /></div>
            <span>BIRRTRUST / API PREVIEW</span>
            <span className="api-window__status"><i /> PREVIEW</span>
          </div>
          <div className="api-window__tabs" role="tablist" aria-label="Code example language">
            <button className={tab === 'curl' ? 'is-active' : ''} type="button" role="tab" aria-selected={tab === 'curl'} onClick={() => setTab('curl')}>cURL</button>
            <button className={tab === 'javascript' ? 'is-active' : ''} type="button" role="tab" aria-selected={tab === 'javascript'} onClick={() => setTab('javascript')}>JavaScript</button>
            <button className="api-window__copy" type="button" onClick={copySnippet} aria-label="Copy code example">
              <Icon name={copied ? 'check' : 'copy'} size={16} />{copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="api-window__code"><code>{examples[tab]}</code></pre>
          <div className="api-window__response">
            <span><i /> EXAMPLE RESPONSE</span>
            <code>{'{'} <b>"status"</b>: <em>"verified"</em>, <b>"transaction_id"</b>: <em>"vrf_demo_01"</em> {'}'}</code>
          </div>
          <p className="api-window__disclaimer">Illustrative example only. API is not connected yet.</p>
        </div>
      </div>
    </section>
  );
}
