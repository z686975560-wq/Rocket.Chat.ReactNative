import React, { type ReactElement } from 'react';

import { useTheme } from '../../../theme';
import Button from '../../../containers/Button';
import I18n from '../../../i18n';
import type { IInviteSubscription } from '../../../definitions';
import Chip from '../../../containers/Chip';
import { RoomInfoPlaceholder } from './RoomInfoPlaceholder';

type InvitedRoomProps = {
	title: string;
	description: string;
	inviter: IInviteSubscription['inviter'];
	loading?: boolean;
	onAccept: () => Promise<void>;
	onReject: () => Promise<void>;
};

export const InvitedRoom = ({ title, description, inviter, loading, onAccept, onReject }: InvitedRoomProps): ReactElement => {
	const { colors } = useTheme();

	return (
		<RoomInfoPlaceholder
			icon='mail'
			title={title}
			description={description}
			actions={
				<>
					<Button title={I18n.t('accept')} loading={loading} onPress={onAccept} />
					<Button
						title={I18n.t('reject')}
						type='secondary'
						loading={loading}
						backgroundColor={colors.surfaceTint}
						onPress={onReject}
					/>
				</>
			}>
			<Chip avatar={inviter.username} text={inviter.name || inviter.username} fullWidth />
		</RoomInfoPlaceholder>
	);
};
