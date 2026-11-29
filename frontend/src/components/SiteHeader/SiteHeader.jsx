import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Brand from '../Brand/Brand.jsx';
import { pagePath } from '../../config/api.js';
import '../../styles/HomePage.css';

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [developerOpen, setDeveloperOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const developerButton = useRef(null);
  const dropdown = useRef(null);

  useEffect(() => {
    if (!developerOpen) return undefined;

    const positionMenu = () => {
      const bounds = developerButton.current?.getBoundingClientRect();
      if (!bounds) return;
      const width = Math.min(440, window.innerWidth - 32);
      const left = bounds.left + bounds.width / 2 - width / 2;
      setMenuPosition({ top: bounds.bottom + 12, left: Math.min(Math.max(16, left), window.innerWidth - width - 16) });
    };
    const closeFromOutside = (event) => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !developerButton.current?.contains(event.target) && !dropdown.current?.contains(event.target))) setDeveloperOpen(false);
    };

    positionMenu();
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    document.addEventListener('keydown', closeFromOutside);
    document.addEventListener('pointerdown', closeFromOutside);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
      document.removeEventListener('keydown', closeFromOutside);
      document.removeEventListener('pointerdown', closeFromOutside);
    };
  }, [developerOpen]);

  const closeMenus = () => {
    setMobileOpen(false);
    setDeveloperOpen(false);
  };

  return <header className="redesign-nav">
    <div className="redesign-shell redesign-nav__inner">
      <Brand />
      <button className="redesign-nav__toggle" type="button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen}>{mobileOpen ? '×' : '☰'}</button>
      <nav className={`redesign-nav__links${mobileOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <a href={pagePath('#product')} onClick={closeMenus}>Product</a>
        <a href={pagePath('#pricing')} onClick={closeMenus}>Pricing</a>
        <a href={pagePath('#how-it-works')} onClick={closeMenus}>How it works</a>
        <div className={`redesign-nav__menu${developerOpen ? ' is-open' : ''}`}>
          <button ref={developerButton} type="button" aria-expanded={developerOpen} aria-haspopup="true" onClick={() => setDeveloperOpen((open) => !open)}>Developers</button>
        </div>
        <a href={pagePath('#providers')} onClick={closeMenus}>Providers</a>
        <a href={pagePath('#contact')} onClick={closeMenus}>Contact Us</a>
        <a className="redesign-nav__login" href={pagePath('login')} onClick={closeMenus}>Sign in</a>
        <a className="redesign-button redesign-button--nav" href={pagePath('login')} onClick={closeMenus}>Get started <span>↗</span></a>
      </nav>
    </div>
    {developerOpen && menuPosition && createPortal(
      <div ref={dropdown} className="redesign-nav__dropdown redesign-nav__dropdown--portal" style={menuPosition} aria-label="Developer resources">
        <a href={pagePath('docs')} onClick={closeMenus}>API Documentation<small>Read the contract</small></a>
        <a href={pagePath('rest-api')} onClick={closeMenus}>REST API Examples<small>Copy ready requests</small></a>
      </div>,
      document.body,
    )}
  </header>;
}
