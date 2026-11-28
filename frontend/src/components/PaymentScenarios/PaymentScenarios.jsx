import React from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/PaymentScenarios.css';

const scenarios = [
  { icon: 'building', label: 'AT THE COUNTER', text: '“The receipt came through. Does the reference match before I hand over the order?”', initials: '01' },
  { icon: 'receipt', label: 'DURING RECONCILIATION', text: '“Can I compare the amount and payment details with what we expected?”', initials: '02' },
];

export default function PaymentScenarios() {
  return (
    <section className="payment-scenarios section shell" aria-labelledby="scenarios-title">
      <div className="payment-scenarios__heading">
        <span className="section-kicker">EVERYDAY PAYMENT MOMENTS</span>
        <h2 id="scenarios-title">A little more clarity<br />at the right moment.</h2>
        <p>Example situations a consistent receipt review flow is designed to support.</p>
      </div>
      <div className="payment-scenarios__grid">
        {scenarios.map((scenario) => <article className="scenario-card" key={scenario.label}>
          <div className="scenario-card__top"><span className="scenario-card__icon"><Icon name={scenario.icon} size={22} /></span><span>{scenario.label}</span><i>“</i></div>
          <blockquote>{scenario.text}</blockquote>
          <div className="scenario-card__person"><span>{scenario.initials}</span><b>Illustrative scenario</b></div>
        </article>)}
      </div>
    </section>
  );
}
