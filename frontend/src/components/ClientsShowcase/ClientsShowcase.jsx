import React, { useRef } from 'react';
import Icon from '../Icon/Icon.jsx';
import '../../styles/ClientsShowcase.css';

const clients = [
  ['Mesi Gebeta', 'client-mark--mesi'],
  ['Bethlehem Hotel', 'client-mark--bethlehem'],
  ['South Gate', 'client-mark--southgate'],
  ['Maraki English', 'client-mark--maraki'],
  ['Nathan Topup', 'client-mark--nathan'],
  ['BTR Topup', 'client-mark--btr'],
  ['ScholarXIV', 'client-mark--scholar'],
];

export default function ClientsShowcase() {
  const rail = useRef(null);
  const scroll = (direction) => rail.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });

  return (
    <div className="clients-showcase">
      <section className="clients-board shell" id="clients" aria-labelledby="clients-title">
        <span className="clients-board__corner clients-board__corner--tl" /><span className="clients-board__corner clients-board__corner--tr" />
        <span className="clients-board__corner clients-board__corner--bl" /><span className="clients-board__corner clients-board__corner--br" />
        <h2 id="clients-title">Our Clients and Partners</h2>
        <div className="clients-board__rail-wrap">
          <button className="clients-board__arrow" type="button" onClick={() => scroll(-1)} aria-label="Scroll client logos left"><Icon name="left" size={22} /></button>
          <div className="clients-board__rail" ref={rail}>
            {clients.map(([name, style]) => <div className={`client-mark ${style}`} key={name} aria-label={name}><span>{name}</span></div>)}
          </div>
          <button className="clients-board__arrow" type="button" onClick={() => scroll(1)} aria-label="Scroll client logos right"><Icon name="right" size={22} /></button>
        </div>
      </section>

      <section className="clients-feature shell" aria-labelledby="clients-feature-title">
        <div className="clients-feature__copy">
          <span className="section-kicker">VERIFY ON THE GO</span>
          <h2 id="clients-feature-title">A clearer check,<br /><span>wherever work happens.</span></h2>
          <p>A mobile-friendly receipt check for busy counters, deliveries, and bookings. Try the current demo right here.</p>
          <a className="button" href="#verify">Try the mobile demo <Icon name="right" size={17} /></a>
        </div>
        <div className="clients-feature__photo">
          <img src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85" alt="A small business team working together" loading="lazy" />
          <span className="clients-feature__badge"><span className="clients-feature__badge-icon"><Icon name="check" size={17} /></span><span>Receipt check demo<br /><b>No payment is processed</b></span></span>
        </div>
      </section>
    </div>
  );
}
