const { encodeToQuotedPrintable, decodeQuotedPrintable, normalizePhone } = require('../utils/decoder');

describe('utils/decoder.js', () => {
    describe('encodeToQuotedPrintable', () => {
        test('should encode Chinese characters correctly', () => {
            const result = encodeToQuotedPrintable('张三');
            expect(result).toBe('=E5=BC=A0=E4=B8=89');
        });

        test('should encode empty string', () => {
            expect(encodeToQuotedPrintable('')).toBe('');
        });

        test('should encode null/undefined', () => {
            expect(encodeToQuotedPrintable(null)).toBe('');
            expect(encodeToQuotedPrintable(undefined)).toBe('');
        });

        test('should encode ASCII characters', () => {
            const result = encodeToQuotedPrintable('Hello');
            expect(result).toBe('Hello');
        });
    });

    describe('decodeQuotedPrintable', () => {
        test('should decode Chinese characters correctly', () => {
            const result = decodeQuotedPrintable('=E5=BC=A0=E4=B8=89');
            expect(result).toBe('张三');
        });

        test('should decode empty string', () => {
            expect(decodeQuotedPrintable('')).toBe('');
        });

        test('should decode null/undefined', () => {
            expect(decodeQuotedPrintable(null)).toBe('');
            expect(decodeQuotedPrintable(undefined)).toBe('');
        });

        test('should decode ASCII', () => {
            const result = decodeQuotedPrintable('Hello');
            expect(result).toBe('Hello');
        });
    });

    describe('normalizePhone', () => {
        test('should remove spaces', () => {
            expect(normalizePhone('138 0013 8000')).toBe('13800138000');
        });

        test('should remove dashes', () => {
            expect(normalizePhone('138-0013-8000')).toBe('13800138000');
        });

        test('should remove parentheses', () => {
            expect(normalizePhone('(010) 1234-5678')).toBe('01012345678');
        });

        test('should remove dots', () => {
            expect(normalizePhone('138.0013.8000')).toBe('13800138000');
        });

        test('should handle null/undefined', () => {
            expect(normalizePhone(null)).toBe('');
            expect(normalizePhone(undefined)).toBe('');
        });

        test('should handle empty string', () => {
            expect(normalizePhone('')).toBe('');
        });
    });
});
