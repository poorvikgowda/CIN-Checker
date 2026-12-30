import { describe, expect, it } from 'vitest';
import { validateLLPIN } from './llpinValidator';

describe('validateLLPIN — structural format examples', () => {
  it('accepts a valid 7-character LLPIN and leaves unencoded fields null', () => {
    const result = validateLLPIN('AAA1234');

    expect(result.isValid).toBe(true);
    expect(result.identifier).toBe('AAA1234');
    expect(result.identifierType).toBe('LLPIN');
    expect(result.entityType).toBe('LLP');
    expect(result.listingStatus).toBeNull();
    expect(result.industryCode).toBeNull();
    expect(result.stateCode).toBeNull();
    expect(result.stateName).toBeNull();
    expect(result.incorporationYear).toBeNull();
    expect(result.companyTypeCode).toBeNull();
    expect(result.companyTypeName).toBeNull();
    expect(result.registrationNumber).toBeNull();
    expect(result.errors).toHaveLength(0);
    expect(result.verificationStatus).toBe('Format validated only');
  });

  it('accepts a hyphenated LLPIN and normalizes it while preserving original input', () => {
    const result = validateLLPIN('AAA-1234');

    expect(result.isValid).toBe(true);
    expect(result.originalInput).toBe('AAA-1234');
    expect(result.identifier).toBe('AAA1234');
  });

  it('normalizes lowercase and surrounding whitespace', () => {
    const result = validateLLPIN('  aab-5678  ');

    expect(result.isValid).toBe(true);
    expect(result.originalInput).toBe('aab-5678');
    expect(result.identifier).toBe('AAB5678');
  });

  it('rejects LLPIN with invalid length', () => {
    expect(validateLLPIN('AA1234').isValid).toBe(false);
    expect(validateLLPIN('AAA12345').isValid).toBe(false);
  });

  it('rejects LLPIN with invalid prefix or numeric sequence', () => {
    const badPrefix = validateLLPIN('A1A1234');
    expect(badPrefix.isValid).toBe(false);
    expect(badPrefix.errors.some((e) => e.code === 'LLPIN_INVALID_PREFIX')).toBe(true);

    const badSeq = validateLLPIN('AAA12A4');
    expect(badSeq.isValid).toBe(false);
    expect(badSeq.errors.some((e) => e.code === 'LLPIN_INVALID_SEQUENCE')).toBe(true);
  });

  it('rejects misplaced or double hyphens', () => {
    const misplaced = validateLLPIN('AA-12345');
    expect(misplaced.isValid).toBe(false);
    expect(misplaced.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(true);

    const doubled = validateLLPIN('AAA--1234');
    expect(doubled.isValid).toBe(false);
    expect(doubled.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(true);
  });

  it('reports length error without misleading separator error when hyphen is at index 3', () => {
    const tooLong = validateLLPIN('AAA-12345');
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.some((e) => e.code === 'LLPIN_INVALID_LENGTH')).toBe(true);
    expect(tooLong.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(false);
  });
});
