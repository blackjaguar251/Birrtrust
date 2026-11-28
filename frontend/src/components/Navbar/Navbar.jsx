import React, { useState } from 'react';
import Brand from '../Brand/Brand.jsx';
import Icon from '../Icon/Icon.jsx';
import '../../styles/Navbar.css';

const menus = {
  Resources: [['Payment network', '#providers'], ['How it works', '#how-it-works'], ['For everyone', '#for-everyone']],
  Developers: [['API overview', '#developers'], ['Build with Verify.et', '#developers']],
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  return (
    <header className="site-header">
      <nav className="nav shell" aria-label="Main navigation">
        <Brand />
        <button className="nav__toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={23} /></button>
        <div className={`nav__links${open ? ' nav__links--open' : ''}`}>
          <a href="/" onClick={() => setOpen(false)}>Home</a>
          <a href="#how-it-works" onClick={() => setOpen(false)}>Application</a>
          <a href="#for-everyone" onClick={() => setOpen(false)}>Pricing</a>
          <a href="#verify" onClick={() => setOpen(false)}>Verify</a>
          {Object.entries(menus).map(([label, items]) => <div className={`nav__menu${activeMenu === label ? ' nav__menu--open' : ''}`} key={label}>
            <button type="button" aria-expanded={activeMenu === label} onClick={() => setActiveMenu(activeMenu === label ? '' : label)}>{label}<span className="nav__chevron" /></button>
            <div className="nav__dropdown">{items.map(([item, href]) => <a key={item} href={href} onClick={() => { setOpen(false); setActiveMenu(''); }}>{item}</a>)}</div>
          </div>)}
          <a href="#contact" onClick={() => setOpen(false)}>Contact Us</a>
          <a className="button button--small" href="/login" onClick={() => setOpen(false)}>Get Started Now</a>
        </div>
      </nav>
    </header>
  );
}
