import React, { useRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/VerifyForm.css';

export default function VerifyForm() {
  const [receipt, setReceipt] = useState('');
  const [fileName, setFileName] = useState('');
  const [message, setMessage] = useState('');
  const inputRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    if (!receipt.trim() && !fileName) {
      setMessage('Add a transaction reference or choose a receipt to see the demo preview.');
      return;
    }
    setMessage('Demo only — live transaction checks will be available when the verification API is connected.');
  }

  function handleFile(event) {
    const file = event.target.files?.[0];
    setFileName(file?.name || '');
    setMessage('');
  }

  return (
    <section className="verify-wrap shell" id="verify">
      <div className="verify-panel">
        <div className="verify-panel__intro"><span className="section-kicker">START WITH A RECEIPT</span><h2>Let’s check that payment.</h2><p>Paste a transaction reference, or add a receipt to get started.</p></div>
        <form className="verify-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="receipt-input">Transaction reference or receipt text</label>
          <div className="verify-form__input-wrap"><Icon name="receipt" size={19} /><input id="receipt-input" value={receipt} onChange={(event) => { setReceipt(event.target.value); setMessage(''); }} placeholder="Paste a receipt link, SMS, or transaction reference…" autoComplete="off" /><input ref={inputRef} className="sr-only" type="file" accept="image/*,.pdf" onChange={handleFile} /><button className="verify-form__upload" type="button" onClick={() => inputRef.current?.click()} aria-label="Upload a receipt"><Icon name="upload" size={18} /><span>Add receipt</span></button></div>
          <button className="button verify-form__submit" type="submit">Check payment <Icon name="right" size={17} /></button>
        </form>
        <div className="verify-panel__foot"><span><Icon name="lock" size={14} /> Demo only — nothing is sent to a server</span><span>{fileName ? <><Icon name="receipt" size={14} /> {fileName}</> : 'Images, PDF, or pasted text'}</span></div>
        {message && <p className="verify-form__message" role="status">{message}</p>}
      </div>
    </section>
  );
}
