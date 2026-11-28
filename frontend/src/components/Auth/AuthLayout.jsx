import React from 'react';
import Brand from '../Brand/Brand.jsx';
import '../../styles/Auth.css';

export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual__brand"><Brand light /></div>
        <div className="auth-visual__content">
          <span className="auth-kicker">BIRRTRUST · PAYMENT SIGNAL</span>
          <h1>Know what’s real.<br /><em>Move with confidence.</em></h1>
          <p>One calm workspace for verifying payments across Ethiopia’s payment network.</p>
          <div className="auth-receipt auth-receipt--top">{`{\n  "payerAcc": "1****5827",\n  "amount": "250 ETB",\n  "txID": "FT25356LL011"\n}`}</div>
          <div className="auth-receipt auth-receipt--bottom"><strong>CLR15FDFI5</strong><span>170 ETB · Verified</span></div>
        </div>
        <div className="auth-visual__footer"><span>●</span> Built for clearer, safer payments.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-panel__inner">{children}</div>
      </section>
    </main>
  );
}
