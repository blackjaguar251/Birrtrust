import React from 'react';
import '../../styles/Brand.css';
import logo from '../../assets/logo/companylogo.png';

export default function Brand({ light = false }) {
  return <a className={`brand${light ? ' brand--light' : ''}`} href="/" aria-label="BirrTrust home"><img className="brand__logo" src={logo} alt="BirrTrust" /></a>;
}
