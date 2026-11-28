import React from 'react';
import Brand from '../Brand/Brand.jsx';
import Icon from '../Icon/Icon.jsx';
import '../../styles/Footer.css';

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer__inner shell">
        <div className="footer__top">
          <div className="footer__brand">
            <Brand />
            <p>Clearer payment checks for people<br />and businesses in Ethiopia.</p>
          </div>
          <nav className="footer__links" aria-label="Footer navigation">
            <div><span>EXPLORE</span><a href="#verify">Verify a receipt</a><a href="#providers">Banks and wallets</a><a href="#how-it-works">Product notes</a></div>
            <div><span>BUILD</span><a href="#developers">API preview</a><a href="#for-everyone">Integration concepts</a><a href="mailto:hello@birrtrust.et">Contact us</a></div>
          </nav>
          <a className="footer__contact" href="mailto:hello@birrtrust.et">Talk to our team <Icon name="right" size={16} /></a>
        </div>
        <div className="footer__wordmark" aria-hidden="true">BirrTrust</div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} BirrTrust</span>
          <span>Demo experience — no live payment verification yet.</span>
          <a href="#home">Back to top <Icon name="right" size={14} /></a>
        </div>
      </div>
      <div className="footer__signature"><span className="footer__signature-mark" />Made with care in Ethiopia</div>
    </footer>
  );
}
