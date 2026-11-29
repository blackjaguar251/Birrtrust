import React from 'react';
import portrait from '../../assets/contact/developer-workspace.jpg';
import { pagePath } from '../../config/api.js';
import '../../styles/ContactSection.css';

const email = 'hello@birrtrust.et';
const emailLink = (subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

const contactOptions = [
  {
    number: '01',
    title: 'API and integration',
    description: 'Questions about API keys, request setup, supported providers, or a response you received.',
    subject: 'BirrTrust API and integration',
  },
  {
    number: '02',
    title: 'Product and verification support',
    description: 'Need help using the app, understanding a verification, or resolving a product issue?',
    subject: 'BirrTrust product support',
  },
  {
    number: '03',
    title: 'Enterprise and partnerships',
    description: 'Discuss volume, team onboarding, provider coverage, or a tailored rollout.',
    subject: 'BirrTrust enterprise inquiry',
  },
];

export default function ContactSection() {
  return <section className="contact-section" id="contact">
    <div className="redesign-shell">
      <div className="contact-intro">
        <div className="contact-intro__copy">
          <span className="redesign-eyebrow">CONTACT BIRRTRUST</span>
          <h2>Let’s make your<br /><em>next step clear.</em></h2>
          <p>Talk with us about payment verification, your integration, or how BirrTrust can fit your team’s workflow.</p>
          <a className="contact-email" href={emailLink('Hello BirrTrust')}><span>EMAIL OUR TEAM</span><b>{email}</b><i aria-hidden="true">↗</i></a>
          <small className="contact-email-note">Opens a new message in your email app.</small>
        </div>
        <figure className="contact-portrait">
          <img src={portrait} alt="BirrTrust developer at a workstation" loading="lazy" />
          <figcaption><span className="contact-portrait__dot" /><span><b>Built with care in Ethiopia</b><small>Payment tools for real workflows</small></span></figcaption>
        </figure>
      </div>

      <div className="contact-options" aria-label="Contact reasons">
        {contactOptions.map((option) => <article className="contact-option" key={option.number}>
          <span className="contact-option__number">{option.number}</span>
          <h3>{option.title}</h3>
          <p>{option.description}</p>
          <a href={emailLink(option.subject)}>Email about this <span aria-hidden="true">↗</span></a>
        </article>)}
      </div>

      <div className="contact-help">
        <div>
          <span className="redesign-eyebrow">HELP US HELP YOU</span>
          <h3>What to include in your message</h3>
          <p>A little context helps us route your question to the right place.</p>
        </div>
        <ul>
          <li>The product area: API, app, workspace, or a specific provider.</li>
          <li>What you were trying to do and what happened instead.</li>
          <li>For API issues, include the endpoint and HTTP status. Redact private data from screenshots.</li>
        </ul>
      </div>

      <div className="contact-security"><span aria-hidden="true">✳</span><p><b>Keep your account safe.</b> Don’t email passwords, API keys, full account numbers, or unredacted receipts. For integration steps, start with the <a href={pagePath('docs')}>API documentation</a> or <a href={pagePath('rest-api')}>REST API examples</a>.</p></div>
    </div>
  </section>;
}
