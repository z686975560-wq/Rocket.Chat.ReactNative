import normalizeMessage from './normalizeMessage';

describe('normalizeMessage', () => {
	it('returns null when the message is falsy', () => {
		expect(normalizeMessage(undefined)).toBeNull();
		expect(normalizeMessage(null)).toBeNull();
	});

	it('applies defaults for reactions, unread, attachments and urls', () => {
		const result = normalizeMessage({ _id: '1', msg: 'hello' }) as any;
		expect(result.reactions).toEqual([]);
		expect(result.unread).toBe(false);
		expect(result.attachments).toEqual([]);
		expect(result.urls).toEqual([]);
		expect(result._updatedAt).toBeInstanceOf(Date);
	});

	it('keeps a provided _updatedAt', () => {
		const updatedAt = new Date('2020-01-01T00:00:00.000Z');
		const result = normalizeMessage({ _id: '1', _updatedAt: updatedAt }) as any;
		expect(result._updatedAt).toBe(updatedAt);
	});

	it('normalizes non-array attachments to an empty array', () => {
		const result = normalizeMessage({ _id: '1', attachments: 'not-an-array' }) as any;
		expect(result.attachments).toEqual([]);
	});

	it('filters falsy attachments, defaults fields and converts attachment ts to a Date', () => {
		const result = normalizeMessage({
			_id: '1',
			attachments: [null, { title: 'file', ts: '2020-01-01T00:00:00.000Z' }]
		}) as any;
		expect(result.attachments).toHaveLength(1);
		expect(result.attachments[0].fields).toEqual([]);
		expect(result.attachments[0].ts).toBeInstanceOf(Date);
	});

	it('converts a reactions object into an array of reaction entries', () => {
		const result = normalizeMessage({
			_id: 'msg',
			reactions: {
				':+1:': { usernames: ['rocket.cat'], names: ['Rocket Cat'] }
			}
		}) as any;
		expect(result.reactions).toEqual([
			{
				_id: 'msg:+1:',
				emoji: ':+1:',
				usernames: ['rocket.cat'],
				names: ['Rocket Cat']
			}
		]);
	});

	it('leaves an existing reactions array untouched', () => {
		const reactions = [{ _id: 'r1', emoji: ':+1:', usernames: ['rocket.cat'] }];
		const result = normalizeMessage({ _id: 'msg', reactions }) as any;
		expect(result.reactions).toEqual(reactions);
	});

	it('converts a translations object into an array and sets autoTranslate', () => {
		const result = normalizeMessage({
			_id: 'msg',
			translations: { 'pt-BR': 'olá', en: 'hello' }
		}) as any;
		expect(result.autoTranslate).toBe(true);
		expect(result.translations).toEqual([
			{ _id: 'msgpt-BR', language: 'pt-BR', value: 'olá' },
			{ _id: 'msgen', language: 'en', value: 'hello' }
		]);
	});

	it('does not set autoTranslate for an empty translations object', () => {
		const result = normalizeMessage({ _id: 'msg', translations: {} }) as any;
		expect(result.autoTranslate).toBeUndefined();
	});

	it('normalizes starred as a boolean', () => {
		expect((normalizeMessage({ _id: '1', starred: [{ _id: 'u1' }] }) as any).starred).toBe(true);
		expect((normalizeMessage({ _id: '2', starred: [] }) as any).starred).toBe(false);
		expect((normalizeMessage({ _id: '3', starred: { _id: 'u1' } }) as any).starred).toBe(true);
		expect((normalizeMessage({ _id: '4' }) as any).starred).toBeFalsy();
	});
});
