import { splitTouchableStyle } from './touchableStyle';

describe('splitTouchableStyle', () => {
	it('returns empty groups for undefined style', () => {
		const { marginStyles, backgroundColor, borderRadius, viewStyle } = splitTouchableStyle(undefined);
		expect(backgroundColor).toBeUndefined();
		expect(borderRadius).toBeUndefined();
		expect(viewStyle).toEqual({});
		expect(Object.values(marginStyles).every(v => v === undefined)).toBe(true);
	});

	it('extracts backgroundColor and borderRadius out of the view style', () => {
		const { backgroundColor, borderRadius, viewStyle } = splitTouchableStyle({
			backgroundColor: 'red',
			borderRadius: 8,
			padding: 4
		});
		expect(backgroundColor).toBe('red');
		expect(borderRadius).toBe(8);
		expect(viewStyle).toEqual({ padding: 4 });
	});

	it('splits margins away from the view style', () => {
		const { marginStyles, viewStyle } = splitTouchableStyle({
			margin: 1,
			marginTop: 2,
			marginBottom: 3,
			marginLeft: 4,
			marginRight: 5,
			marginHorizontal: 6,
			marginVertical: 7,
			marginStart: 8,
			marginEnd: 9,
			padding: 10
		});
		expect(marginStyles).toEqual({
			margin: 1,
			marginTop: 2,
			marginBottom: 3,
			marginLeft: 4,
			marginRight: 5,
			marginHorizontal: 6,
			marginVertical: 7,
			marginStart: 8,
			marginEnd: 9
		});
		expect(viewStyle).toEqual({ padding: 10 });
	});

	it('flattens an array of styles', () => {
		const { backgroundColor, viewStyle, marginStyles } = splitTouchableStyle([
			{ padding: 1 },
			{ backgroundColor: 'blue', margin: 2 }
		]);
		expect(backgroundColor).toBe('blue');
		expect(viewStyle).toEqual({ padding: 1 });
		expect(marginStyles.margin).toBe(2);
	});
});
