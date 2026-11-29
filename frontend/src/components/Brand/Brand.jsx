import React from 'react';
import '../../styles/Brand.css';
import logo from '../../assets/logo/companylogo.png';
import { pagePath } from '../../config/api.js';

export default function Brand({ light = false }) {
  return <a className={`brand${light ? ' brand--light' : ''}`} href={pagePath()} aria-label="BirrTrust home"><img className="brand__logo" src={logo} alt="BirrTrust" /></a>;
}
