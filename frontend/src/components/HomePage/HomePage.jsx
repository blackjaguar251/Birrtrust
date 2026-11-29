import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Brand from '../Brand/Brand.jsx';
import cbeLogo from '../../assets/logo/cbe.jfif';
import telebirrLogo from '../../assets/logo/tele birr.jfif';
import dashenLogo from '../../assets/logo/dashen.png';
import awashLogo from '../../assets/logo/awash.png';
import abyssiniaLogo from '../../assets/logo/abyssinia.jfif';
import coopLogo from '../../assets/logo/coop bank of oromia.jfif';
import cbeBirrLogo from '../../assets/logo/cbe birr.jfif';
import mpesaLogo from '../../assets/logo/mpeasa.jfif';
import anbesaLogo from '../../assets/logo/anbesa.jfif';
import hibretLogo from '../../assets/logo/hibret.jfif';
import nibLogo from '../../assets/logo/nib.png';
import wegagenLogo from '../../assets/logo/wegagen.jfif';
import zemenLogo from '../../assets/logo/zemen.jfif';
import '../../styles/HomePage.css';
import PricingSection from '../Pricing/PricingSection.jsx';
import ContactSection from '../ContactSection/ContactSection.jsx';
import { API_BASE } from '../../config/api.js';

const providers = [
  ['CBE', cbeLogo], ['telebirr', telebirrLogo], ['Dashen', dashenLogo],
  ['Awash', awashLogo], ['Abyssinia', abyssiniaLogo], ['COOP', coopLogo],
  ['CBE Birr', cbeBirrLogo], ['M-PESA', mpesaLogo], ['Anbesa', anbesaLogo],
  ['Hibret', hibretLogo], ['NIB', nibLogo], ['Wegagen', wegagenLogo], ['Zemen', zemenLogo],
];

const steps = [
  ['01', 'Send one request', 'Pass a receipt, reference, image, or PDF to the same endpoint.'],
  ['02', 'We read the signal', 'BirrTrust identifies the provider and extracts the payment details.'],
  ['03', 'Get a clear answer', 'Receive one predictable JSON response your product can act on.'],
];

function getReceiptId(value) {
  const input = value.trim();
  if (/^https?:\/\//i.test(input)) {
    try { return new URL(input).pathname.split('/').filter(Boolean).at(-1) || ''; }
    catch { return ''; }
  }
  return input;
}

export default function HomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [developerMenuOpen, setDeveloperMenuOpen] = useState(false);
  const [developerMenuPosition, setDeveloperMenuPosition] = useState(null);
  const [reference, setReference] = useState('');
  const [demoMessage, setDemoMessage] = useState('');
  const [receiptResult, setReceiptResult] = useState(null);
  const [checkingReceipt, setCheckingReceipt] = useState(false);
  const [paymentCardFlipped, setPaymentCardFlipped] = useState(false);

  useEffect(() => {
    if (!developerMenuOpen) return undefined;
    const updateMenuPosition = () => {
      const button = document.querySelector('.redesign-nav__menu > button');
      const bounds = button?.getBoundingClientRect();
      if (!bounds) return;
      const menuWidth = Math.min(440, window.innerWidth - 32);
      const centeredLeft = bounds.left + bounds.width / 2 - menuWidth / 2;
      setDeveloperMenuPosition({ top: bounds.bottom + 12, left: Math.min(Math.max(16, centeredLeft), window.innerWidth - menuWidth - 16) });
    };
    const closeMenu = (event) => {
      const button = document.querySelector('.redesign-nav__menu > button');
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !button?.contains(event.target) && !document.querySelector('.redesign-nav__dropdown--portal')?.contains(event.target))) setDeveloperMenuOpen(false);
    };
    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    document.addEventListener('keydown', closeMenu);
    document.addEventListener('pointerdown', closeMenu);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
      document.removeEventListener('keydown', closeMenu);
      document.removeEventListener('pointerdown', closeMenu);
    };
  }, [developerMenuOpen]);

  async function runDemo(event) {
    event.preventDefault();
    setReceiptResult(null);
    const receiptId = getReceiptId(reference);
    if (!/^v2-[A-Za-z0-9_-]{8,120}$/.test(receiptId)) { setDemoMessage('Enter a CBE transaction ID starting with v2-, or paste its receipt link.'); return; }
    setReference(receiptId);
    setCheckingReceipt(true); setDemoMessage('Reading receipt…');
    try {
      const response = await fetch(API_BASE + '/api/v1/verify-link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transactionId: receiptId }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to read this receipt.');
      setReceiptResult(result); setDemoMessage('');
    } catch (error) { setDemoMessage(error.message); }
    finally { setCheckingReceipt(false); }
  }

  return <div className="redesign-home">
    <header className="redesign-nav">
      <div className="redesign-shell redesign-nav__inner"><Brand /><button className="redesign-nav__toggle" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? '×' : '☰'}</button><nav className={mobileOpen ? 'redesign-nav__links is-open' : 'redesign-nav__links'}><a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a><a href="#how-it-works" onClick={() => setMobileOpen(false)}>How it works</a><div className={`redesign-nav__menu${developerMenuOpen ? ' is-open' : ''}`}><button type="button" aria-expanded={developerMenuOpen} onClick={() => setDeveloperMenuOpen(!developerMenuOpen)}>Developers</button><div className="redesign-nav__dropdown"><a href="/docs" onClick={() => { setMobileOpen(false); setDeveloperMenuOpen(false); }}>API Documentation <small>Read the contract</small></a><a href="/rest-api" onClick={() => { setMobileOpen(false); setDeveloperMenuOpen(false); }}>REST API Examples <small>Copy ready requests</small></a></div></div><a href="#providers" onClick={() => setMobileOpen(false)}>Providers</a><a href="#contact" onClick={() => setMobileOpen(false)}>Contact Us</a><a className="redesign-nav__login" href="/login" onClick={() => setMobileOpen(false)}>Sign in</a><a className="redesign-button redesign-button--nav" href="/login" onClick={() => setMobileOpen(false)}>Get started <span>↗</span></a></nav></div>
    </header>
    {developerMenuOpen && developerMenuPosition && createPortal(<div className="redesign-nav__dropdown redesign-nav__dropdown--portal" style={developerMenuPosition} aria-label="Developer resources"><a href="/docs" onClick={() => { setMobileOpen(false); setDeveloperMenuOpen(false); }}>API Documentation <small>Read the contract</small></a><a href="/rest-api" onClick={() => { setMobileOpen(false); setDeveloperMenuOpen(false); }}>REST API Examples <small>Copy ready requests</small></a></div>, document.body)}
    <main>
      <section className="redesign-hero" id="product"><div className="redesign-shell redesign-hero__grid"><div className="redesign-hero__copy"><div className="redesign-pill"><span className="redesign-pill__dot" /> Payment truth, in one request</div><h1>Stop guessing.<br /><em>Start knowing.</em></h1><p className="redesign-hero__lead">A calmer way to verify Ethiopian payments. One API reads the receipt, finds the provider, and returns an answer your product understands.</p><div className="redesign-hero__actions"><a className="redesign-button" href="/login">Build with BirrTrust <span>↗</span></a><a className="redesign-text-link" href="#how-it-works">See how it works <span>↓</span></a></div><div className="redesign-hero__trust"><span>Trusted signal layer</span><div className="redesign-avatar-stack"><b>BT</b><b>✓</b><b>ET</b></div><span>for modern payment teams</span></div></div><div className="redesign-hero__visual"><div className="redesign-orbit redesign-orbit--one" /><div className="redesign-orbit redesign-orbit--two" /><div className="redesign-status-card"><span className="redesign-status-card__pulse" /> LIVE RECEIPT SIGNAL <strong>98.4%</strong></div><div className={`redesign-receipt redesign-bank-card${paymentCardFlipped ? ' is-flipped' : ''}`} role="button" tabIndex={0} aria-pressed={paymentCardFlipped} aria-label="BirrTrust payment card. Activate to flip the card." onClick={() => setPaymentCardFlipped((flipped) => !flipped)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setPaymentCardFlipped((flipped) => !flipped); } }}>
  <div className="redesign-bank-card__top">
    <div className="redesign-bank-card__brand"><span className="redesign-bank-card__mark">B</span><span><b>BirrTrust</b><small>PAYMENT NETWORK</small></span></div>
    <span className="redesign-bank-card__status"><i /> PAYMENT FOUND</span>
  </div>
  <div className="redesign-bank-card__chip-row"><span className="redesign-bank-card__chip" /><span className="redesign-bank-card__contactless">)))</span></div>
  <div className="redesign-bank-card__number">•••• <span>••••</span> <span>••••</span> <b>1378</b></div>
  <div className="redesign-bank-card__bottom">
    <div className="redesign-bank-card__holder"><small>TO ELENA KEBEDE TESFAYE</small><b>HIWOT TADESE ALEMU</b></div>
    <div className="redesign-bank-card__amount"><small>AMOUNT</small><b>479 <span>ETB</span></b></div>
  </div>
</div><div className="redesign-floating-chip redesign-floating-chip--top">✦ <span>All providers<br /><b>one interface</b></span></div><div className="redesign-floating-chip redesign-floating-chip--bottom">↗ <span>Response time<br /><b>240 ms</b></span></div></div></div></section>
      <section className="redesign-provider-rail" id="providers"><div className="redesign-provider-rail__inner"><span>WORKS ACROSS YOUR NETWORK</span><div className="redesign-provider-logos" aria-label="Banks and wallets"><div className="redesign-provider-logos__track">{[0, 1].map((copy) => <div className="redesign-provider-logos__group" key={copy} aria-hidden={copy === 1}>{providers.map(([name, logo]) => <div key={`${copy}-${name}`}><img src={logo} alt={copy === 0 ? `${name} logo` : ''} /><b>{name}</b></div>)}</div>)}</div></div><span className="redesign-provider-count">+ more connected</span></div></section>
      <section className="redesign-section redesign-section--light" id="how-it-works"><div className="redesign-shell"><div className="redesign-section-heading"><div><span className="redesign-eyebrow">THE SIMPLE PART</span><h2>Receipts are messy.<br /><span>Your integration shouldn’t be.</span></h2></div><p>Every bank formats information differently. Your app gets one clean contract, every time.</p></div><div className="redesign-steps">{steps.map(([number, title, text]) => <article className="redesign-step" key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><i>↗</i></article>)}</div></div></section>
      <section className="redesign-bento" id="developers"><div className="redesign-shell"><div className="redesign-bento__intro"><span className="redesign-eyebrow">BUILT FOR MOMENTUM</span><h2>More signal.<br /><span>Less friction.</span></h2><p>From a marketplace checkout to an internal finance tool, verification should feel like a small, reliable building block.</p></div><div className="redesign-bento__grid"><article className="redesign-bento-card redesign-bento-card--code"><div className="redesign-card-label"><span>01</span> DEVELOPER FIRST</div><h3>One request.<br />One response.</h3><pre>{"POST /api/v1/verify\nx-api-key: bt_live_7hQm2K••••••\n\n{\n  \"success\": true,\n  \"source\": \"mbreciept.cbe.com.et\",\n  \"format\": \"json\",\n  \"sender\": \"Hiwot Tadese Alemu\",\n  \"senderAccountLast4\": \"1378\",\n  \"receiver\": \"Elena Kebede Tesfaye\",\n  \"amount\": 479,\n  \"currency\": \"ETB\",\n  \"time\": \"2026-11-26T12:00:00Z\",\n  \"reference\": \"FT26550GV9W7\",\n  \"providerStatus\": \"COMPLETED\",\n  \"message\": \"Receipt details found.\"\n}"}</pre><a href="http://localhost:3001/api/v1" target="_blank" rel="noreferrer">Explore the API ↗</a></article><article className="redesign-bento-card redesign-bento-card--green"><div className="redesign-card-label"><span>02</span> HUMAN READABLE</div><div className="redesign-mini-chart"><div className="redesign-chart__top"><span>Successful checks</span><b>+18.2%</b></div><div className="redesign-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="redesign-chart__labels"><span>Mon</span><span>Today</span></div></div><h3>Clarity compounds.</h3><p>Turn payment noise into decisions people can trust.</p></article><article className="redesign-bento-card redesign-bento-card--purple"><div className="redesign-card-label"><span>03</span> READY TO GROW</div><div className="redesign-network-icon">◎</div><h3>Built for every<br />payment path.</h3><p>Start with a receipt. Scale to the network.</p></article></div></div></section>
      <PricingSection />
      <section className="redesign-verify"><div className="redesign-shell redesign-verify__inner"><div><span className="redesign-eyebrow">TRY THE FLOW</span><h2>See the answer<br /><em>before you build.</em></h2><p>Paste the CBE transaction ID beginning with <code>v2-</code>. If you paste the full receipt link, the page keeps only its transaction ID.</p></div><form className="redesign-demo" onSubmit={runDemo}><label htmlFor="demo-reference">CBE transaction ID</label><div><input id="demo-reference" value={reference} onChange={(event) => { setReference(event.target.value); setDemoMessage(''); setReceiptResult(null); }} placeholder="v2-hfHCxOlp094j3zj92BbK" /><button type="submit" disabled={checkingReceipt}>{checkingReceipt ? 'Reading…' : <>Check <span>↗</span></>}</button></div>{demoMessage && <small className={checkingReceipt ? 'is-loading' : ''}>{demoMessage}</small>}{receiptResult && <div className="redesign-result" role="status"><div className="redesign-result__head"><strong>{receiptResult.message}</strong><span>✓</span></div><div className="redesign-result__grid"><div><small>Sender</small><b>{receiptResult.sender || 'Not found'}</b></div><div><small>Sender account</small><b>{receiptResult.senderAccountLast4 ? `•••• ${receiptResult.senderAccountLast4}` : 'Not found'}</b></div><div><small>Amount</small><b>{receiptResult.amount ? `${receiptResult.amount.toLocaleString()} ${receiptResult.currency || 'ETB'}` : 'Not found'}</b></div><div><small>Receiver</small><b>{receiptResult.receiver || 'Not found'}</b></div><div><small>Time</small><b>{receiptResult.time || 'Not found'}</b></div></div></div>}<span className="redesign-demo__note">CBE host is fixed by BirrTrust · No bank selection required</span></form></div></section>
      <ContactSection />
      <section className="redesign-final"><div className="redesign-shell"><div className="redesign-final__box"><span className="redesign-eyebrow">THE NEXT PAYMENT IS ALREADY MOVING</span><h2>Make trust<br /><em>the default.</em></h2><a className="redesign-button redesign-button--cream" href="/login">Create your workspace <span>↗</span></a><div className="redesign-final__orb" /></div></div></section>
    </main>
    <footer className="redesign-footer"><div className="redesign-shell redesign-footer__inner"><Brand /><span>Payment verification infrastructure for Ethiopia.</span><span>© 2026 BirrTrust</span></div></footer>
  </div>;
}

