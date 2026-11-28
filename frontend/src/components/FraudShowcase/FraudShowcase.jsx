import React from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/FraudShowcase.css';

const details = [
  ['Payment amount', 'ETB 1,250.00', 'matches'],
  ['Reference', '•••• 8042', 'review'],
  ['Payment time', 'Today, 10:42 AM', 'matches'],
];

export default function FraudShowcase() {
  return (
    <section className="fraud-showcase section shell" aria-labelledby="fraud-title">
      <div className="fraud-showcase__copy">
        <span className="section-kicker">A SECOND LOOK, MADE SIMPLE</span>
        <h2 id="fraud-title">Make suspicious details<br /><span>easier to spot.</span></h2>
        <p>Use a consistent checklist to compare the information on a receipt before you complete a sale, booking, or handoff.</p>
        <a className="text-link" href="#verify">Try the receipt demo <Icon name="right" size={17} /></a>
        <small>Illustrative interface. The demo does not detect fraud or contact banks.</small>
      </div>
      <div className="fraud-showcase__visual" aria-label="Illustrative receipt review screen">
        <div className="fraud-phone">
          <div className="fraud-phone__notch" />
          <div className="fraud-phone__top"><span>10:42</span><span>● ● ▰</span></div>
          <div className="fraud-phone__brand"><span className="fraud-phone__mark" />BirrTrust</div>
          <div className="fraud-phone__title">Receipt review</div>
          <div className="fraud-phone__amount">ETB 1,250.00</div>
          <div className="fraud-phone__provider">Mobile payment · CBE</div>
          <div className="fraud-phone__details">
            {details.map(([label, value, status]) => <div className="fraud-phone__row" key={label}>
              <span>{label}<b>{value}</b></span>
              <i className={`fraud-phone__status fraud-phone__status--${status}`} aria-label={status === 'review' ? 'Needs review' : 'Matches'}>{status === 'review' ? '!' : '✓'}</i>
            </div>)}
          </div>
          <div className="fraud-phone__notice"><Icon name="spark" size={17} /><span>Compare the reference with your payment notification.</span></div>
          <div className="fraud-phone__button">Review details</div>
        </div>
        <div className="fraud-callout"><span><Icon name="shield" size={20} /></span><b>Take a moment<br />to review</b></div>
        <span className="fraud-orbit fraud-orbit--one" /><span className="fraud-orbit fraud-orbit--two" />
      </div>
    </section>
  );
}
