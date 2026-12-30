import type { CompanyTypeInfo } from '../types';

/**
 * Documented 3-letter company ownership / classification codes appearing in
 * positions 13–15 of an Indian 21-character CIN.
 *
 * Unknown 3-letter alphabetic codes are intentionally NOT auto-rejected:
 * because MCA may introduce or revise codes over time, unrecognized codes
 * emit a warning while preserving structural validity if all other rules pass.
 */
export const COMPANY_TYPES: Readonly<Record<string, CompanyTypeInfo>> = {
  PLC: {
    code: 'PLC',
    name: 'Public Limited Company',
    description: 'Non-government company incorporated as a public limited company.',
  },
  PTC: {
    code: 'PTC',
    name: 'Private Limited Company',
    description:
      'Non-government private limited company. Note: OPC status is not always indicated solely by PTC in legacy or master-data views.',
  },
  OPC: {
    code: 'OPC',
    name: 'One Person Company',
    description:
      'One Person Company incorporated under Section 2(62) of the Companies Act, 2013.',
    note: 'Historically some OPC disclosures appear alongside a separate company class attribute in MCA master data; confirm via official MCA records.',
  },
  GOI: {
    code: 'GOI',
    name: 'Government of India Company',
    description: 'Central Government company / undertaking.',
  },
  SGC: {
    code: 'SGC',
    name: 'State Government Company',
    description: 'Company owned or controlled by a State Government.',
  },
  FLC: {
    code: 'FLC',
    name: 'Financial Lease Company (Public)',
    description:
      'Public company classified under MCA ownership code FLC (also referenced in some guides as a public subsidiary of a foreign company; verify class in MCA master data).',
    note: 'Secondary sources sometimes describe FLC differently; check the official MCA company master record for authoritative legal class.',
  },
  FTC: {
    code: 'FTC',
    name: 'Subsidiary of a Foreign Company (Private)',
    description: 'Private limited company that is a subsidiary of a foreign company.',
  },
  NPL: {
    code: 'NPL',
    name: 'Not-for-Profit License Company',
    description:
      'Company licensed under Section 8 of the Companies Act, 2013 (or Section 25 of the 1956 Act).',
  },
  GAP: {
    code: 'GAP',
    name: 'General Association (Public)',
    description: 'Public general association registered under the Companies Act.',
  },
  GAT: {
    code: 'GAT',
    name: 'General Association (Private)',
    description: 'Private general association registered under the Companies Act.',
  },
  ULL: {
    code: 'ULL',
    name: 'Unlimited Liability Company (Public)',
    description: 'Public company with unlimited liability of its members.',
  },
  ULT: {
    code: 'ULT',
    name: 'Unlimited Liability Company (Private)',
    description: 'Private company with unlimited liability of its members.',
  },
};

export function lookupCompanyType(code: string): CompanyTypeInfo | undefined {
  return COMPANY_TYPES[code.toUpperCase()];
}

export const COMPANY_TYPES_COUNT = Object.keys(COMPANY_TYPES).length;
