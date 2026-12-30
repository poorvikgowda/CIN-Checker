import { describe, expect, it } from 'vitest';
import { validateCIN } from './cinValidator';

const REF_YEAR = 2026;

describe('validateCIN — structural format examples', () => {
  it('accepts a structurally valid listed CIN and decodes every segment', () => {
    const result = validateCIN('L17110MH1973PLC019786', { referenceYear: REF_YEAR });

    expect(result.isValid).toBe(true);
    expect(result.identifierType).toBe('CIN');
    expect(result.entityType).toBe('Company');
    expect(result.identifier).toBe('L17110MH1973PLC019786');
    expect(result.listingStatus).toBe('Listed');
    expect(result.industryCode).toBe('17110');
    expect(result.stateCode).toBe('MH');
    expect(result.stateName).toBe('Maharashtra');
    expect(result.stateIsHistorical).toBe(false);
    expect(result.incorporationYear).toBe(1973);
    expect(result.companyTypeCode).toBe('PLC');
    expect(result.companyTypeName).toBe('Public Limited Company');
    expect(result.registrationNumber).toBe('019786');
    expect(result.errors).toHaveLength(0);
    expect(result.warnings).toHaveLength(0);
    expect(result.verificationStatus).toBe('Format validated only');
    expect(result.segments).toHaveLength(6);
  });

  it('accepts a structurally valid unlisted CIN', () => {
    const result = validateCIN('U72900KA2020PTC123456', { referenceYear: REF_YEAR });

    expect(result.isValid).toBe(true);
    expect(result.listingStatus).toBe('Unlisted');
    expect(result.stateCode).toBe('KA');
    expect(result.stateName).toBe('Karnataka');
    expect(result.companyTypeCode).toBe('PTC');
    expect(result.companyTypeName).toBe('Private Limited Company');
    expect(result.errors).toHaveLength(0);
  });

  it('normalizes lowercase input and surrounding whitespace while preserving originalInput', () => {
    const result = validateCIN('   u72900ka2020ptc123456  ', { referenceYear: REF_YEAR });

    expect(result.isValid).toBe(true);
    expect(result.originalInput).toBe('u72900ka2020ptc123456');
    expect(result.identifier).toBe('U72900KA2020PTC123456');
  });

  it('rejects CIN with invalid length', () => {
    const shortRes = validateCIN('L17110MH1973PLC01978', { referenceYear: REF_YEAR });
    expect(shortRes.isValid).toBe(false);
    expect(shortRes.errors[0]?.code).toBe('CIN_INVALID_LENGTH');

    const longRes = validateCIN('L17110MH1973PLC0197860', { referenceYear: REF_YEAR });
    expect(longRes.isValid).toBe(false);
    expect(longRes.errors[0]?.code).toBe('CIN_INVALID_LENGTH');
  });

  it('rejects CIN with invalid listing status prefix', () => {
    const result = validateCIN('X17110MH1973PLC019786', { referenceYear: REF_YEAR });
    expect(result.isValid).toBe(false);
    expect(result.listingStatus).toBeNull();
    expect(result.errors.some((e) => e.code === 'CIN_INVALID_LISTING_STATUS')).toBe(true);
  });

  it('rejects CIN with non-numeric industry code', () => {
    const result = validateCIN('U72A00KA2020PTC123456', { referenceYear: REF_YEAR });
    expect(result.isValid).toBe(false);
    expect(result.industryCode).toBeNull();
    expect(result.errors.some((e) => e.code === 'CIN_INVALID_INDUSTRY_CODE')).toBe(true);
  });

  it('rejects CIN with non-alphabetic or unknown state code', () => {
    const nonAlpha = validateCIN('U72900K12020PTC123456', { referenceYear: REF_YEAR });
    expect(nonAlpha.isValid).toBe(false);
    expect(nonAlpha.errors.some((e) => e.code === 'CIN_STATE_NOT_ALPHA')).toBe(true);

    const unknown = validateCIN('U72900ZZ2020PTC123456', { referenceYear: REF_YEAR });
    expect(unknown.isValid).toBe(false);
    expect(unknown.errors.some((e) => e.code === 'CIN_UNKNOWN_STATE_CODE')).toBe(true);
  });

  it('accepts historical state codes with an explicit warning', () => {
    const result = validateCIN('U85110OR2009NPL011234', { referenceYear: REF_YEAR });
    expect(result.isValid).toBe(true);
    expect(result.stateCode).toBe('OR');
    expect(result.stateIsHistorical).toBe(true);
    expect(result.warnings.some((w) => w.code === 'CIN_HISTORICAL_STATE_CODE')).toBe(true);
  });

  it('accepts documented regional ROC codes such as PN and TZ', () => {
    const pune = validateCIN('U74999PN2021OPC098765', { referenceYear: REF_YEAR });
    expect(pune.isValid).toBe(true);
    expect(pune.stateCode).toBe('PN');
    expect(pune.stateName).toContain('Pune');
    expect(pune.companyTypeCode).toBe('OPC');
  });

  it('rejects CIN with non-numeric or implausible incorporation year', () => {
    const alphaYear = validateCIN('U72900KA202XPTC123456', { referenceYear: REF_YEAR });
    expect(alphaYear.isValid).toBe(false);
    expect(alphaYear.errors.some((e) => e.code === 'CIN_YEAR_NOT_NUMERIC')).toBe(true);

    const futureYear = validateCIN('U72900KA2099PTC123456', { referenceYear: REF_YEAR });
    expect(futureYear.isValid).toBe(false);
    expect(futureYear.errors.some((e) => e.code === 'CIN_YEAR_OUT_OF_RANGE')).toBe(true);

    const tooEarly = validateCIN('U72900KA1799PTC123456', { referenceYear: REF_YEAR });
    expect(tooEarly.isValid).toBe(false);
    expect(tooEarly.errors.some((e) => e.code === 'CIN_YEAR_OUT_OF_RANGE')).toBe(true);
  });

  it('rejects non-alphabetic company type characters and warns on unknown 3-letter codes', () => {
    const invalidChars = validateCIN('U72900KA2020P1C123456', { referenceYear: REF_YEAR });
    expect(invalidChars.isValid).toBe(false);
    expect(invalidChars.errors.some((e) => e.code === 'CIN_COMPANY_TYPE_NOT_ALPHA')).toBe(
      true,
    );

    const unknownCode = validateCIN('U65990DL2018XYZ004321', { referenceYear: REF_YEAR });
    expect(unknownCode.isValid).toBe(true);
    expect(unknownCode.companyTypeCode).toBe('XYZ');
    expect(unknownCode.companyTypeName).toBeNull();
    expect(unknownCode.warnings.some((w) => w.code === 'CIN_UNKNOWN_COMPANY_TYPE')).toBe(
      true,
    );
  });

  it('rejects non-numeric registration number and warns on all zeros', () => {
    const invalidReg = validateCIN('U72900KA2020PTC12345A', { referenceYear: REF_YEAR });
    expect(invalidReg.isValid).toBe(false);
    expect(invalidReg.errors.some((e) => e.code === 'CIN_INVALID_REG_NUMBER')).toBe(true);

    const zeroReg = validateCIN('U72900KA2020PTC000000', { referenceYear: REF_YEAR });
    expect(zeroReg.isValid).toBe(true);
    expect(zeroReg.warnings.some((w) => w.code === 'CIN_ZERO_REG_NUMBER')).toBe(true);
  });

  it('collects multiple independent errors on a single malformed CIN', () => {
    const result = validateCIN('X72A00ZZ2099P1C12345A', { referenceYear: REF_YEAR });
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(5);
  });
});
