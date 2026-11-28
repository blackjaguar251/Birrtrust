import React from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/ForEveryone.css';

const features = [
  { icon: 'code', label: 'DEVELOPER PREVIEW', title: 'REST API examples', text: 'See how a future server-side integration could send a provider and payment reference.', link: 'View API preview', href: '#developers', visual: 'code' },
  { icon: 'globe', label: 'BUSINESS TOOLS', title: 'Reporting pipeline', text: 'A concept for turning verification activity into a clearer view of daily operations.', link: 'See the concept', href: '#updates', visual: 'chart' },
  { icon: 'receipt', label: 'MOBILE WORKFLOW', title: 'Your pocket terminal', text: 'A mobile-first direction for checking receipts at a counter or away from a desk.', link: 'Try the demo', href: '#verify', visual: 'phone' },
];

function FeatureVisual({ type }) {
  if (type === 'code') return <div className="integration-visual integration-visual--code"><span>JS</span><span>PY</span><span>API</span><i /><i /><i /></div>;
  if (type === 'chart') return <div className="integration-visual integration-visual--chart"><div><b>Daily checks</b><strong>—</strong></div><span /><span /><span /><span /><span /><small>Reporting concept</small></div>;
  return <div className="integration-visual integration-visual--phone"><div><span /><b>Receipt check</b><i>✓</i><small>Sample mobile layout</small></div></div>;
}

export default function ForEveryone() {
  return (
    <section className="audiences-section section" id="for-everyone">
      <div className="shell">
        <div className="section-heading section-heading--center">
          <span className="section-kicker">A PLATFORM THAT CAN GROW</span>
          <h2>Best DX for payment integration</h2>
        </div>
        <div className="audience-grid">
          {features.map((feature) => <article className="audience-card" key={feature.title}>
            <FeatureVisual type={feature.visual} />
            <span className="section-kicker">{feature.label}</span>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
            <a className="text-link" href={feature.href}>{feature.link} <Icon name="right" size={16} /></a>
          </article>)}
        </div>
        <p className="integration-note">These are product directions and interface previews; live provider integrations are not connected yet.</p>
      </div>
    </section>
  );
}
