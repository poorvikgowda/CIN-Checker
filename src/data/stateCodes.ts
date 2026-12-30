import type { StateCodeInfo } from '../types';

/**
 * Mapping of 2-letter state, Union Territory, historical, and regional ROC
 * jurisdiction codes appearing in positions 7–8 of an Indian 21-character CIN.
 *
 * Important caveat:
 * This mapping is maintained from publicly documented Ministry of Corporate
 * Affairs (MCA) CIN conventions and company master-data filings. It is not
 * guaranteed to be exhaustive across future ROC reorganizations. Unknown
 * alphabetic codes are flagged as warnings/errors depending on strictness —
 * see cinValidator.ts.
 */
export const STATE_CODES: Readonly<Record<string, StateCodeInfo>> = {
  // Current States
  AP: {
    code: 'AP',
    name: 'Andhra Pradesh',
    category: 'state',
    isHistorical: false,
    note: 'Pre-2014 registrations in Telangana also originally used AP.',
  },
  AR: {
    code: 'AR',
    name: 'Arunachal Pradesh',
    category: 'state',
    isHistorical: false,
  },
  AS: {
    code: 'AS',
    name: 'Assam',
    category: 'state',
    isHistorical: false,
  },
  BR: {
    code: 'BR',
    name: 'Bihar',
    category: 'state',
    isHistorical: false,
  },
  CT: {
    code: 'CT',
    name: 'Chhattisgarh',
    category: 'state',
    isHistorical: false,
    note: 'Primary MCA CIN code for Chhattisgarh (ROC Chhattisgarh / Bilaspur).',
  },
  GA: {
    code: 'GA',
    name: 'Goa',
    category: 'state',
    isHistorical: false,
  },
  GJ: {
    code: 'GJ',
    name: 'Gujarat',
    category: 'state',
    isHistorical: false,
  },
  HR: {
    code: 'HR',
    name: 'Haryana',
    category: 'state',
    isHistorical: false,
  },
  HP: {
    code: 'HP',
    name: 'Himachal Pradesh',
    category: 'state',
    isHistorical: false,
  },
  JH: {
    code: 'JH',
    name: 'Jharkhand',
    category: 'state',
    isHistorical: false,
    note: 'Formed in November 2000; earlier entities may carry BR.',
  },
  KA: {
    code: 'KA',
    name: 'Karnataka',
    category: 'state',
    isHistorical: false,
  },
  KL: {
    code: 'KL',
    name: 'Kerala',
    category: 'state',
    isHistorical: false,
  },
  MP: {
    code: 'MP',
    name: 'Madhya Pradesh',
    category: 'state',
    isHistorical: false,
  },
  MH: {
    code: 'MH',
    name: 'Maharashtra',
    category: 'state',
    isHistorical: false,
  },
  MN: {
    code: 'MN',
    name: 'Manipur',
    category: 'state',
    isHistorical: false,
  },
  ML: {
    code: 'ML',
    name: 'Meghalaya',
    category: 'state',
    isHistorical: false,
  },
  MZ: {
    code: 'MZ',
    name: 'Mizoram',
    category: 'state',
    isHistorical: false,
  },
  NL: {
    code: 'NL',
    name: 'Nagaland',
    category: 'state',
    isHistorical: false,
  },
  OD: {
    code: 'OD',
    name: 'Odisha',
    category: 'state',
    isHistorical: false,
    note: 'Current code following the renaming of Orissa (historical code: OR).',
  },
  PB: {
    code: 'PB',
    name: 'Punjab',
    category: 'state',
    isHistorical: false,
  },
  RJ: {
    code: 'RJ',
    name: 'Rajasthan',
    category: 'state',
    isHistorical: false,
  },
  SK: {
    code: 'SK',
    name: 'Sikkim',
    category: 'state',
    isHistorical: false,
  },
  TN: {
    code: 'TN',
    name: 'Tamil Nadu',
    category: 'state',
    isHistorical: false,
  },
  TS: {
    code: 'TS',
    name: 'Telangana',
    category: 'state',
    isHistorical: false,
    note: 'Primary MCA code for Telangana (TG also appears in some periods).',
  },
  TR: {
    code: 'TR',
    name: 'Tripura',
    category: 'state',
    isHistorical: false,
  },
  UP: {
    code: 'UP',
    name: 'Uttar Pradesh',
    category: 'state',
    isHistorical: false,
  },
  UT: {
    code: 'UT',
    name: 'Uttarakhand',
    category: 'state',
    isHistorical: false,
    note: 'Current MCA CIN code for Uttarakhand (older records may show UR or UA).',
  },
  WB: {
    code: 'WB',
    name: 'West Bengal',
    category: 'state',
    isHistorical: false,
  },

  // Union Territories
  AN: {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    category: 'union-territory',
    isHistorical: false,
  },
  CH: {
    code: 'CH',
    name: 'Chandigarh',
    category: 'union-territory',
    isHistorical: false,
  },
  DL: {
    code: 'DL',
    name: 'Delhi',
    category: 'union-territory',
    isHistorical: false,
  },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    category: 'union-territory',
    isHistorical: false,
    note: 'Historically designated Dadra and Nagar Haveli prior to the 2020 UT merger with DD.',
  },
  JK: {
    code: 'JK',
    name: 'Jammu and Kashmir',
    category: 'union-territory',
    isHistorical: false,
    note: 'Reorganized as a Union Territory in 2019; earlier Ladakh entities may also carry JK.',
  },
  LA: {
    code: 'LA',
    name: 'Ladakh',
    category: 'union-territory',
    isHistorical: false,
    note: 'Union Territory formed in 2019; some MCA reference tables also cite LH.',
  },
  LD: {
    code: 'LD',
    name: 'Lakshadweep',
    category: 'union-territory',
    isHistorical: false,
  },
  PY: {
    code: 'PY',
    name: 'Puducherry',
    category: 'union-territory',
    isHistorical: false,
    note: 'Formerly Pondicherry.',
  },

  // Historical / Superseded / Alternate State Codes
  CG: {
    code: 'CG',
    name: 'Chhattisgarh',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'CT',
    note: 'Common state abbreviation, though MCA CINs typically use CT for Chhattisgarh.',
  },
  DD: {
    code: 'DD',
    name: 'Daman and Diu (Historical UT)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'DN',
    note: 'Merged with Dadra and Nagar Haveli in January 2020.',
  },
  LH: {
    code: 'LH',
    name: 'Ladakh (Alternate Code)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'LA',
    note: 'Alternate code cited in some MCA lists for the Union Territory of Ladakh.',
  },
  OR: {
    code: 'OR',
    name: 'Odisha (formerly Orissa)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'OD',
    note: 'Historical code retained by companies incorporated prior to the transition to OD.',
  },
  TG: {
    code: 'TG',
    name: 'Telangana (Alternate / Historical Code)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'TS',
    note: 'Used during Telangana state transition periods; TS is the primary MCA CIN code.',
  },
  UA: {
    code: 'UA',
    name: 'Uttarakhand (formerly Uttaranchal)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'UT',
    note: 'Historical code used following the formation of Uttaranchal in 2000.',
  },
  UK: {
    code: 'UK',
    name: 'Uttarakhand (Alternate Abbreviation)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'UT',
    note: 'General ISO/postal abbreviation; MCA CIN filings primarily use UT or legacy UR/UA.',
  },
  UR: {
    code: 'UR',
    name: 'Uttarakhand (Historical Code)',
    category: 'historical',
    isHistorical: true,
    supersededBy: 'UT',
    note: 'Legacy MCA code found in older Uttarakhand / Uttaranchal company registrations.',
  },

  // Documented Regional / Sub-State ROC Jurisdiction Codes
  DC: {
    code: 'DC',
    name: 'Delhi (ROC Delhi-II)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC sub-jurisdiction code assigned under MCA decentralization.',
  },
  ME: {
    code: 'ME',
    name: 'Maharashtra (ROC Nagpur)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC jurisdiction code for Nagpur/Vidarbha in Maharashtra.',
  },
  MR: {
    code: 'MR',
    name: 'Maharashtra (ROC Mumbai-II)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC sub-jurisdiction code covering Mumbai-II districts.',
  },
  PN: {
    code: 'PN',
    name: 'Maharashtra (ROC Pune)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC jurisdiction code for Pune, Maharashtra.',
  },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu (ROC Coimbatore)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC jurisdiction code for Coimbatore, Tamil Nadu.',
  },
  UW: {
    code: 'UW',
    name: 'Uttar Pradesh (ROC UP-II / Noida)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC sub-jurisdiction code for western Uttar Pradesh (Noida).',
  },
  WR: {
    code: 'WR',
    name: 'West Bengal (ROC Kolkata-II)',
    category: 'roc',
    isHistorical: false,
    note: 'Regional ROC sub-jurisdiction code covering Kolkata-II.',
  },
};

export function lookupStateCode(code: string): StateCodeInfo | undefined {
  return STATE_CODES[code.toUpperCase()];
}

export const STATE_CODES_COUNT = Object.keys(STATE_CODES).length;
