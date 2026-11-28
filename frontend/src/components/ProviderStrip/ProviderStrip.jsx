import React from 'react';
import '../../styles/ProviderStrip.css';
import abyssiniaLogo from '../../assets/logo/abyssinia.jfif';
import awashLogo from '../../assets/logo/awash.png';
import cbeBirrLogo from '../../assets/logo/cbe birr.jfif';
import cbeLogo from '../../assets/logo/cbe.jfif';
import coopLogo from '../../assets/logo/coop bank of oromia.jfif';
import dashenLogo from '../../assets/logo/dashen.png';
import mpesaLogo from '../../assets/logo/mpeasa.jfif';
import telebirrLogo from '../../assets/logo/tele birr.jfif';

const providers = [
  { name: 'Commercial Bank of Ethiopia', shortName: 'CBE', logo: cbeLogo },
  { name: 'Telebirr', shortName: 'telebirr', logo: telebirrLogo },
  { name: 'Dashen Bank', shortName: 'Dashen', logo: dashenLogo },
  { name: 'Bank of Abyssinia', shortName: 'Abyssinia', logo: abyssiniaLogo },
  { name: 'M-PESA', shortName: 'M-PESA', logo: mpesaLogo },
  { name: 'Cooperative Bank of Oromia', shortName: 'Coop', logo: coopLogo },
  { name: 'CBE Birr', shortName: 'CBE Birr', logo: cbeBirrLogo },
  { name: 'Awash Bank', shortName: 'Awash', logo: awashLogo },
];

export default function ProviderStrip() {
  return (
    <section className="provider-strip" id="providers" aria-label="Supported payment providers">
      <div className="provider-strip__inner shell">
        <p className="provider-strip__label">Banks and wallets for<br />transaction verification</p>
        <div className="provider-strip__track" aria-label="Banks and wallets">
          <div className="provider-strip__marquee">
            {[0, 1].map((copy) => <div className="provider-strip__group" key={copy} aria-hidden={copy === 1}>
              {providers.map((provider) => <div className="provider-chip" key={provider.name} title={provider.name}>
                <img src={provider.logo} alt={copy === 0 ? provider.name : ''} loading="lazy" />
                <span>{provider.shortName}</span>
              </div>)}
            </div>)}
          </div>
        </div>
      </div>
    </section>
  );
}
