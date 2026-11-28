import React from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/TrustSection.css';

export default function TrustSection() {
  return (
    <section className="trust-section section shell" id="security">
      <div className="trust-section__heading">
        <span className="section-kicker">PRIVACY AND CLARITY FIRST</span>
        <h2>Security is part<br />of the design.</h2>
        <p>The demo keeps receipt details in your browser. As the product grows, privacy, clear consent, and careful data handling remain core design principles.</p>
        <a className="text-link" href="#verify">Try the private demo <Icon name="right" size={16} /></a>
      </div>
      <div className="trust-art" aria-label="Shield representing privacy by design">
        <span className="trust-art__ring trust-art__ring--outer" /><span className="trust-art__ring trust-art__ring--inner" />
        <div className="trust-art__shield"><Icon name="shield" size={150} /><span><Icon name="check" size={43} /></span></div>
        <div className="trust-art__note"><span><Icon name="lock" size={18} /></span><b>Demo data stays here<br /><small>Nothing is sent to a server</small></b></div>
      </div>
    </section>
  );
}
