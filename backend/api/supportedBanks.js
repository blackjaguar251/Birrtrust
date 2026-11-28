export const supportedBanks = [
  { code: 'cbe', name: 'Commercial Bank of Ethiopia', aliases: ['cbe', 'commercial bank of ethiopia', 'cbe birr'] },
  { code: 'telebirr', name: 'telebirr', aliases: ['telebirr', 'tele birr'] },
  { code: 'awash', name: 'Awash Bank', aliases: ['awash bank', 'awash'] },
  { code: 'dashen', name: 'Dashen Bank', aliases: ['dashen bank', 'dashen'] },
  { code: 'abyssinia', name: 'Bank of Abyssinia', aliases: ['bank of abyssinia', 'abyssinia'] },
  { code: 'coop', name: 'Cooperative Bank of Oromia', aliases: ['coop bank of oromia', 'cooperative bank of oromia', 'coop bank', 'coop'] },
  { code: 'mpesa', name: 'M-PESA', aliases: ['m-pesa', 'mpesa', 'm pesa'] },
  { code: 'wegagen', name: 'Wegagen Bank', aliases: ['wegagen bank', 'wegagen'] },
  { code: 'hibret', name: 'Hibret Bank', aliases: ['hibret bank', 'hibret'] },
  { code: 'nib', name: 'Nib International Bank', aliases: ['nib international bank', 'nib bank', 'nib'] },
  { code: 'zemen', name: 'Zemen Bank', aliases: ['zemen bank', 'zemen'] },
  { code: 'anbesa', name: 'Lion International Bank', aliases: ['lion international bank', 'anbesa bank', 'anbesa'] },
];

export function detectBank(text) {
  const normalized = text.toLowerCase();
  const match = supportedBanks
    .flatMap((bank) => bank.aliases.map((alias) => ({ bank, alias })))
    .filter(({ alias }) => normalized.includes(alias))
    .sort((left, right) => right.alias.length - left.alias.length)[0];
  return match?.bank || null;
}
