import React, { useState } from 'react';
import { pagePath } from '../../config/api.js';
import '../../styles/PricingSection.css';

const billingTerms = [
  { months: 3, discount: 0, label: '3 months' },
  { months: 6, discount: 0.1, label: '6 months', saving: 'Save 10%' },
  { months: 12, discount: 0.2, label: '12 months', saving: 'Save 20%' },
];

const apiPlans = [
  {
    name: 'Dev Plus', monthly: 500,
    description: 'For growing products connecting payments across channels.',
    features: ['5,000 verifications each month', 'Settlement account matching', 'Analytics and notifications', 'Optional support add-on'],
  },
  {
    name: 'Dev Pro', monthly: 3000, recommended: true,
    description: 'More verification capacity and hands-on controls for your team.',
    features: ['30,000 verifications each month', 'On-demand QR and OCR support', 'Manual verification override', 'Telegram notifications'],
  },
  {
    name: 'Enterprise', custom: true,
    description: 'For high-volume teams that need a tailored rollout and support.',
    features: ['Unlimited verifications', 'Everything in Dev Pro', 'Dedicated priority support', 'Onboarding and training'],
  },
];

const appPlans = [
  {
    name: 'Starter', free: true,
    description: 'A simple way to get started with VerifyET.',
    features: ['200 verifications each month', 'Workspace and core features', 'Telegram notifications'],
  },
  {
    name: 'Verify Pro', annual: 4000, recommended: true,
    description: 'For teams verifying transactions every day in the app.',
    features: ['Unlimited verifications', 'Unlimited QR scanning on your phone', 'Manual verification override', 'Telegram notifications'],
  },
  {
    name: 'Enterprise', custom: true,
    description: 'More control, support, and room to grow across branches.',
    features: ['Unlimited verifications', 'On-demand QR and OCR support', 'Branch-enabled workspaces', 'Priority support and onboarding'],
  },
];

const apiComparison = {
  columns: ['Starter', 'Dev Plus', 'Dev Pro', 'Verify Pro', 'Enterprise'],
  rows: [
    ['Verifications per month', '200', '5,000', '30,000', 'Unlimited', 'Unlimited'],
    ['Smart QR and screenshot scan', true, false, false, true, true],
    ['Team member onboarding', true, true, true, true, true],
    ['Analytics and stats', true, true, true, true, true],
    ['Excel export for accounting', true, true, true, true, true],
    ['Loyal customer tools', true, true, true, true, true],
    ['Notifications', true, true, true, true, true],
    ['API access', true, true, true, false, false],
    ['Support add-on option', false, true, true, true, true],
  ],
};

const appComparison = {
  columns: ['Starter', 'Verify Pro', 'Enterprise'],
  rows: [
    ['Verifications per month', '200', 'Unlimited', 'Unlimited'],
    ['QR scanning', 'Up to plan limit', 'Unlimited on phone', 'On-demand QR and OCR'],
    ['Workspace access', true, true, true],
    ['Manual verification override', false, true, 'Not listed'],
    ['Telegram notifications', true, true, 'Not listed'],
    ['Branch-enabled workspaces', false, false, true],
    ['Dedicated priority support', false, false, true],
    ['Onboarding and training', false, false, true],
  ],
};

function FeatureValue({ value }) {
  if (value === true) return <span className="pricing-check" aria-label="Included">✓</span>;
  if (value === false) return <span className="pricing-cross" aria-label="Not included">—</span>;
  return value;
}

function PlanCard({ plan, mode, term }) {
  const price = plan.monthly && Math.round(plan.monthly * (1 - term.discount));
  const total = price && price * term.months;

  return (
    <article className={`pricing-card${plan.recommended ? ' pricing-card--featured' : ''}${plan.custom ? ' pricing-card--enterprise' : ''}`}>
      {plan.recommended && <div className="pricing-card__ribbon">MOST POPULAR</div>}
      <div className="pricing-card__content">
        <div className="pricing-card__eyebrow">{mode === 'api' ? 'DEVELOPER API' : 'VERIFYET APP'}</div>
        <h3>{plan.name}</h3>
        <p className="pricing-card__description">{plan.description}</p>
        <div className="pricing-card__price">
          {plan.custom ? <><strong>Custom</strong><span>pricing</span></> : plan.free ? <><strong>Free</strong><span>to get started</span></> : plan.annual ? <><strong>{plan.annual.toLocaleString()}</strong><span>ETB / year</span></> : <><strong>{price.toLocaleString()}</strong><span>ETB / month</span></>}
        </div>
        {plan.monthly && <p className="pricing-card__billing">{total.toLocaleString()} ETB billed every {term.months} {term.months === 1 ? 'month' : 'months'}</p>}
        {plan.annual && <p className="pricing-card__billing">One yearly payment</p>}
        {plan.monthly && <p className="pricing-card__term">{term.months}-month minimum term</p>}
        <a className="pricing-card__button" href={pagePath('signup')}>
          {plan.custom ? 'Request enterprise access' : plan.free ? 'Start for free' : 'Choose this plan'} <span aria-hidden="true">↗</span>
        </a>
        <div className="pricing-card__divider" />
        <ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
      </div>
    </article>
  );
}

function ComparisonTable({ comparison }) {
  return (
    <div className="pricing-comparison">
      <div className="pricing-comparison__heading">
        <div><span className="pricing-kicker">THE DETAILS</span><h3>Compare plans</h3></div>
        <p>Choose the level that fits how your team verifies payments.</p>
      </div>
      <div className="pricing-table-scroll" tabIndex="0" aria-label="Scrollable plan comparison">
        <table className="pricing-table">
          <thead><tr><th scope="col">Features</th>{comparison.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{comparison.rows.map(([feature, ...values]) => <tr key={feature}><th scope="row">{feature}</th>{values.map((value, index) => <td key={`${feature}-${index}`}><FeatureValue value={value} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

export default function PricingSection() {
  const [mode, setMode] = useState('api');
  const [term, setTerm] = useState(billingTerms[0]);
  const isApi = mode === 'api';

  return (
    <section className="pricing-section" id="pricing">
      <div className="redesign-shell">
        <header className="pricing-intro">
          <span className="pricing-kicker">CLEAR PLANS. MORE CONFIDENT PAYMENTS.</span>
          <h2>Room to grow.<br /><em>Pricing that keeps up.</em></h2>
          <p>Start with the tools you need today. Add more capacity as your payment volume grows.</p>
        </header>

        <div className="pricing-switch" role="tablist" aria-label="Choose a product">
          <button type="button" role="tab" aria-selected={isApi} className={isApi ? 'is-active' : ''} onClick={() => setMode('api')}>Developer API</button>
          <button type="button" role="tab" aria-selected={!isApi} className={!isApi ? 'is-active' : ''} onClick={() => setMode('app')}>Application</button>
        </div>

        <p className="pricing-note">{isApi ? 'Verify transactions through the API. Choose a 3, 6, or 12-month term; longer terms cost less.' : 'Verify transactions in the BirrTrust app. Start free, or choose a single yearly payment for Verify Pro.'}</p>

        {isApi && <div className="pricing-terms" aria-label="API billing term">
          {billingTerms.map((option) => <button type="button" key={option.months} className={term.months === option.months ? 'is-active' : ''} aria-pressed={term.months === option.months} onClick={() => setTerm(option)}>
            <span>{option.label}</span>{option.saving && <small>{option.saving}</small>}
          </button>)}
        </div>}

        <div className="pricing-cards" key={mode}>
          {(isApi ? apiPlans : appPlans).map((plan) => <PlanCard key={plan.name} plan={plan} mode={mode} term={term} />)}
        </div>

        {isApi && <p className="pricing-starter-note"><span>STARTER</span> — Try the API with 200 verifications per month. See it in the plan comparison below.</p>}

        <ComparisonTable comparison={isApi ? apiComparison : appComparison} />
      </div>
    </section>
  );
}
