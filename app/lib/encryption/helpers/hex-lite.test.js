import { fromBuffer, fromUint8Array, toBuffer, toUint8Array } from './hex-lite';

describe('hex-lite', () => {
	describe('fromUint8Array', () => {
		it('converts a byte array to a lowercase hex string', () => {
			expect(fromUint8Array(new Uint8Array([0, 15, 16, 255]))).toBe('000f10ff');
		});

		it('returns an empty string for an empty array', () => {
			expect(fromUint8Array(new Uint8Array([]))).toBe('');
		});

		it('zero pads single digit bytes', () => {
			expect(fromUint8Array(new Uint8Array([1, 2, 10]))).toBe('01020a');
		});
	});

	describe('toUint8Array', () => {
		it('converts a hex string to a byte array', () => {
			expect(Array.from(toUint8Array('000f10ff'))).toEqual([0, 15, 16, 255]);
		});

		it('returns an empty array for an empty string', () => {
			expect(Array.from(toUint8Array(''))).toEqual([]);
		});

		it('throws for an odd length hex string', () => {
			expect(() => toUint8Array('abc')).toThrow('invalid hex:abc');
		});
	});

	describe('round trip', () => {
		it('fromUint8Array and toUint8Array are inverses', () => {
			const bytes = new Uint8Array([0, 1, 127, 128, 255]);
			expect(Array.from(toUint8Array(fromUint8Array(bytes)))).toEqual(Array.from(bytes));
		});
	});

	describe('buffer helpers', () => {
		it('fromBuffer converts an ArrayBuffer to hex', () => {
			const { buffer } = new Uint8Array([222, 173, 190, 239]);
			expect(fromBuffer(buffer)).toBe('deadbeef');
		});

		it('toBuffer returns an ArrayBuffer that round trips through fromBuffer', () => {
			const buffer = toBuffer('deadbeef');
			expect(buffer).toBeInstanceOf(ArrayBuffer);
			expect(fromBuffer(buffer)).toBe('deadbeef');
		});
	});
});
