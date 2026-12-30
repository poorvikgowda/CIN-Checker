/**
 * Clearly labeled illustrative examples for demonstrating structural validation.
 * Format-valid entries demonstrate parsing and decoding only — this application
 * does NOT query MCA records to verify whether any identifier belongs to an
 * active or real registered entity.
 */
export const SAMPLE_IDENTIFIERS: readonly string[] = [
  'L17110MH1973PLC019786',
  'u72900ka2020ptc123456',
  'U85110OR2009NPL011234',
  'U74999PN2021OPC098765',
  'U65990DL2018XYZ004321',
  'AAA-1234',
  'aab5678',
  'L17110MH1973PLC019786',
  'X17110MH1973PLC019786',
  'U17110ZZ2099PTC00001A',
  'AB-1234',
  'U72900KA2020PTC12',
];

export const SAMPLE_INPUT_TEXT = SAMPLE_IDENTIFIERS.join('\n');
