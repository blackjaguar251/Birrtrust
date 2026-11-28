import React from 'react';
import '../../styles/HowItWorks.css';

const updates = [
  { number: '01', tag: 'DEMO FLOW', title: 'Receipt review', text: 'Paste a reference or select a receipt file to explore the current front-end demo.' },
  { number: '02', tag: 'INTEGRATIONS', title: 'Provider coverage', text: 'Bank and wallet marks show the payment landscape the product is being designed around.' },
  { number: '03', tag: 'DEVELOPER PREVIEW', title: 'API examples', text: 'The code window is illustrative. A live verification API is not connected yet.' },
];

export default function HowItWorks() {
  return (
    <section className="how-section section" id="how-it-works">
      <div className="how-section__board shell">
        <div className="how-section__heading"><span className="section-kicker">PRODUCT NOTES</span><h2>What’s taking shape</h2></div>
        <div className="steps-grid">
          {updates.map((item) => <article className="step-card" key={item.number}>
            <div className="step-card__top"><span>{item.number}</span><span className="step-card__tag">{item.tag}</span></div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>)}
        </div>
      </div>
    </section>
  );
}
