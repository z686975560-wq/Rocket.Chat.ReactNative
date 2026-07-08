import {
	canAutoTranslate,
	getRoomAvatar,
	getRoomTitle,
	getSenderName,
	getUidDirectMessage,
	hasPermission,
	hasRole,
	isGroupChat,
	isRead
} from './helpers';
import { store as reduxStore } from '../../store/auxStore';
import database from '../../database';

jest.mock('../../store/auxStore', () => ({
	store: {
		getState: jest.fn()
	}
}));

jest.mock('../../database', () => ({
	__esModule: true,
	default: {
		active: {
			get: jest.fn()
		}
	}
}));

jest.mock('./log', () => ({
	__esModule: true,
	default: jest.fn()
}));

const mockState = (state: any) => (reduxStore.getState as jest.Mock).mockReturnValue(state);

const baseState = {
	login: { user: { id: 'u1', username: 'john', roles: ['user'] } },
	settings: { UI_Use_Real_Name: false, UI_Allow_room_names_with_special_chars: false, AutoTranslate_Enabled: false },
	permissions: {}
};

beforeEach(() => {
	jest.clearAllMocks();
	mockState(baseState);
});

describe('isGroupChat', () => {
	it('is true when there are more than two uids', () => {
		expect(isGroupChat({ uids: ['a', 'b', 'c'] })).toBe(true);
	});

	it('is true when there are more than two usernames', () => {
		expect(isGroupChat({ usernames: ['a', 'b', 'c'] })).toBe(true);
	});

	it('is false for a direct message with two participants', () => {
		expect(isGroupChat({ uids: ['a', 'b'] })).toBe(false);
	});

	it('is false when there is no room information', () => {
		expect(isGroupChat({})).toBe(false);
	});
});

describe('getRoomAvatar', () => {
	it('returns concatenated uids length and usernames for group chats', () => {
		expect(getRoomAvatar({ uids: ['a', 'b', 'c'], usernames: ['a', 'b', 'c'] })).toBe('3a,b,c');
	});

	it('returns the fname for a discussion (prid set)', () => {
		expect(getRoomAvatar({ prid: 'p1', fname: 'Discussion', name: 'name' })).toBe('Discussion');
	});

	it('returns the name for a regular room', () => {
		expect(getRoomAvatar({ name: 'general' })).toBe('general');
	});
});

describe('getUidDirectMessage', () => {
	it('returns null when there is no room', () => {
		expect(getUidDirectMessage(undefined)).toBeNull();
	});

	it('returns the current user id when the room is itsMe', () => {
		expect(getUidDirectMessage({ itsMe: true })).toBe('u1');
	});

	it('resolves the other uid using the legacy rid method', () => {
		expect(getUidDirectMessage({ rid: 'u1u2', t: 'd' })).toBe('u2');
	});

	it('returns null for a group chat', () => {
		expect(getUidDirectMessage({ uids: ['u1', 'u2', 'u3'] })).toBeNull();
	});

	it('returns the other participant uid in a direct message', () => {
		expect(getUidDirectMessage({ uids: ['u1', 'u2'] })).toBe('u2');
	});
});

describe('getRoomTitle', () => {
	it('returns the fname for federated rooms', () => {
		expect(getRoomTitle({ federated: true, fname: 'Federated', name: 'name' })).toBe('Federated');
	});

	it('joins sorted usernames (excluding self) for unnamed group chats', () => {
		expect(getRoomTitle({ usernames: ['john', 'zoe', 'amy'] })).toBe('amy, zoe');
	});

	it('returns fname when UI_Use_Real_Name is enabled', () => {
		mockState({ ...baseState, settings: { ...baseState.settings, UI_Use_Real_Name: true } });
		expect(getRoomTitle({ fname: 'Real Name', name: 'name' })).toBe('Real Name');
	});

	it('returns the name by default', () => {
		expect(getRoomTitle({ fname: 'Real Name', name: 'name' })).toBe('name');
	});
});

describe('getSenderName', () => {
	it('returns the username when UI_Use_Real_Name is disabled', () => {
		expect(getSenderName({ name: 'John Doe', username: 'john' })).toBe('john');
	});

	it('returns the real name when UI_Use_Real_Name is enabled', () => {
		mockState({ ...baseState, settings: { ...baseState.settings, UI_Use_Real_Name: true } });
		expect(getSenderName({ name: 'John Doe', username: 'john' })).toBe('John Doe');
	});
});

describe('isRead', () => {
	it('returns true when the room is archived', () => {
		expect(isRead({ archived: true, open: true, unread: 5 })).toBe(true);
	});

	it('returns false when the room has unread messages', () => {
		expect(isRead({ archived: false, open: true, unread: 3 })).toBe(false);
	});

	it('returns false when the room has an alert', () => {
		expect(isRead({ archived: false, open: true, unread: 0, alert: true })).toBe(false);
	});

	it('returns true when there is nothing to read', () => {
		expect(isRead({ archived: false, open: true, unread: 0, alert: false })).toBe(true);
	});
});

describe('hasRole', () => {
	it('returns true when the user has the role', () => {
		expect(hasRole('user')).toBe(true);
	});

	it('returns false when the user does not have the role', () => {
		expect(hasRole('admin')).toBe(false);
	});
});

describe('canAutoTranslate', () => {
	it('returns false when AutoTranslate is disabled', () => {
		expect(canAutoTranslate()).toBe(false);
	});

	it('returns false when the user lacks the auto-translate role', () => {
		mockState({
			...baseState,
			settings: { ...baseState.settings, AutoTranslate_Enabled: true },
			permissions: { 'auto-translate': ['admin'] }
		});
		expect(canAutoTranslate()).toBe(false);
	});

	it('returns true when enabled and the user has the required role', () => {
		mockState({
			...baseState,
			settings: { ...baseState.settings, AutoTranslate_Enabled: true },
			permissions: { 'auto-translate': ['user'] }
		});
		expect(canAutoTranslate()).toBe(true);
	});

	it('returns false and logs when state access throws', () => {
		(reduxStore.getState as jest.Mock).mockImplementation(() => {
			throw new Error('boom');
		});
		expect(canAutoTranslate()).toBe(false);
	});
});

describe('hasPermission', () => {
	it('maps permissions against user roles when no rid is provided', async () => {
		mockState({ ...baseState, login: { user: { roles: ['admin'] } } });
		const result = await hasPermission([['admin'], ['moderator']]);
		expect(result).toEqual([true, false]);
	});

	it('merges room roles with user roles when a rid is provided', async () => {
		const find = jest.fn().mockResolvedValue({ roles: ['owner'] });
		(database.active.get as jest.Mock).mockReturnValue({ find });
		mockState({ ...baseState, login: { user: { roles: ['user'] } } });
		const result = await hasPermission([['owner']], 'rid1');
		expect(find).toHaveBeenCalledWith('rid1');
		expect(result).toEqual([true]);
	});

	it('returns all false when the room is not found', async () => {
		const find = jest.fn().mockRejectedValue(new Error('not found'));
		(database.active.get as jest.Mock).mockReturnValue({ find });
		const result = await hasPermission([['owner'], ['admin']], 'missing');
		expect(result).toEqual([false, false]);
	});
});
