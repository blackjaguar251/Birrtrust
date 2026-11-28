import React from 'react';
import Icon from '../Icon/Icon.jsx';
import VerifyForm from '../VerifyForm/VerifyForm.jsx';
import '../../styles/Hero.css';
import cbeLogo from '../../assets/logo/cbe.jfif';
import telebirrLogo from '../../assets/logo/tele birr.jfif';
import dashenLogo from '../../assets/logo/dashen.png';
import abyssiniaLogo from '../../assets/logo/abyssinia.jfif';

const providers = [
  { name: 'CBE', logo: cbeLogo },
  { name: 'Telebirr', logo: telebirrLogo },
  { name: 'Dashen', logo: dashenLogo },
  { name: 'Abyssinia', logo: abyssiniaLogo },
];

export default function Hero() {
  return (
    <section className="hero shell" id="home">
      <div className="network-board" aria-label="Banks, mobile wallets, and applications connect through BirrTrust">
        <svg className="network-board__lines" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
          <path d="M255 80 C255 205 430 210 455 310" /><path d="M420 80 C420 205 455 225 465 310" />
          <path d="M585 80 C585 205 520 235 480 310" /><path d="M750 80 C750 205 570 220 495 310" />
          <path d="M285 325 H410" /><path d="M535 325 H680 C730 325 710 220 755 220" />
          <path d="M535 325 H680 C730 325 710 365 755 365" />
        </svg>
        <svg className="network-board__flow" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
          <path d="M255 80 C255 205 430 210 455 310" /><path d="M420 80 C420 205 455 225 465 310" />
          <path d="M585 80 C585 205 520 235 480 310" /><path d="M750 80 C750 205 570 220 495 310" />
          <path d="M285 325 H410" /><path d="M535 325 H680 C730 325 710 220 755 220" />
          <path d="M535 325 H680 C730 325 710 365 755 365" />
        </svg>
        {providers.map((provider, index) => <div className={`network-provider network-provider--${index + 1}`} key={provider.name}>
          <img src={provider.logo} alt={`${provider.name} logo`} />
        </div>)}
        <div className="network-card network-card--cache"><Icon name="receipt" size={23} /><span>Cache Server</span></div>
        <div className="network-card network-card--core"><span className="network-card__mark" aria-hidden="true" /><span>BirrTrust</span></div>
        <div className="network-card network-card--api"><Icon name="spark" size={23} /><span>API</span></div>
        <div className="network-card network-card--mobile"><Icon name="receipt" size={22} /><span>Mobile<br />Application</span></div>
        <span className="network-board__corner network-board__corner--tl" /><span className="network-board__corner network-board__corner--tr" />
        <span className="network-board__corner network-board__corner--bl" /><span className="network-board__corner network-board__corner--br" />
      </div>
      <div className="hero__copy">
        <span className="eyebrow"><span className="eyebrow__dot" /> RECEIPT VERIFICATION, MADE CLEAR</span>
        <h1>One platform to verify<br />every payment.</h1>
        <p>Check Ethiopian bank and mobile money receipts with confidence.</p>
      </div>
      <VerifyForm />
    </section>
  );
}
