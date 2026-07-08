import { _prepareSettings, parseSettings } from './parseSettings';

describe('parseSettings', () => {
	it('maps each setting id to the value read from its typed field', () => {
		const settings = [
			{ _id: 'UI_Use_Real_Name', valueAsBoolean: true },
			{ _id: 'Message_TimeFormat', valueAsString: 'LT' }
		];
		expect(parseSettings(settings)).toEqual({
			UI_Use_Real_Name: true,
			Message_TimeFormat: 'LT'
		});
	});

	it('reads the value from the type declared in defaultSettings, ignoring other fields', () => {
		const settings = [{ _id: 'UI_Use_Real_Name', valueAsBoolean: false, valueAsString: 'ignored' }];
		expect(parseSettings(settings)).toEqual({ UI_Use_Real_Name: false });
	});

	it('sets undefined for unknown settings', () => {
		const settings = [{ _id: 'Not_A_Real_Setting', valueAsString: 'whatever' }];
		expect(parseSettings(settings)).toEqual({ Not_A_Real_Setting: undefined });
	});

	it('expands mute_unmute into user-muted and user-unmuted for Hide_System_Messages', () => {
		const settings = [{ _id: 'Hide_System_Messages', valueAsArray: ['room_changed_topic', 'mute_unmute'] }];
		expect(parseSettings(settings)).toEqual({
			Hide_System_Messages: ['room_changed_topic', 'user-muted', 'user-unmuted']
		});
	});

	it('returns an empty object for an empty settings array', () => {
		expect(parseSettings([])).toEqual({});
	});
});

describe('_prepareSettings', () => {
	it('copies value into the field named by the setting type', () => {
		const settings = [{ _id: 'UI_Use_Real_Name', value: true }];
		expect(_prepareSettings(settings)).toEqual([{ _id: 'UI_Use_Real_Name', value: true, valueAsBoolean: true }]);
	});

	it('filters out settings that are not in defaultSettings', () => {
		const settings = [
			{ _id: 'UI_Use_Real_Name', value: true },
			{ _id: 'Not_A_Real_Setting', value: 'x' }
		];
		const prepared = _prepareSettings(settings);
		expect(prepared).toHaveLength(1);
		expect(prepared[0]._id).toBe('UI_Use_Real_Name');
	});

	it('returns an empty array when no settings are known', () => {
		expect(_prepareSettings([{ _id: 'Not_A_Real_Setting', value: 'x' }])).toEqual([]);
	});
});
