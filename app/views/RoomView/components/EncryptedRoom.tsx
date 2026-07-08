import React, { type ReactElement } from 'react';
import { Linking } from 'react-native';
import { type NativeStackNavigationProp } from '@react-navigation/native-stack';

import { type ChatsStackParamList } from '../../../stacks/types';
import { useTheme } from '../../../theme';
import Button from '../../../containers/Button';
import { useAppSelector } from '../../../lib/hooks/useAppSelector';
import { LEARN_MORE_E2EE_URL } from '../../../lib/encryption';
import I18n from '../../../i18n';
import { type TNavigation } from '../../../stacks/stackType';
import { RoomInfoPlaceholder } from './RoomInfoPlaceholder';

export const EncryptedRoom = ({
	roomName,
	navigation
}: {
	roomName: string;
	navigation: NativeStackNavigationProp<ChatsStackParamList & TNavigation, 'RoomView'>;
}): ReactElement => {
	const { colors } = useTheme();
	const isMasterDetail = useAppSelector(state => state.app.isMasterDetail);

	const navigate = () => {
		if (isMasterDetail) {
			navigation.navigate('ModalStackNavigator', { screen: 'E2EEnterYourPasswordView' });
		} else {
			navigation.navigate('E2EEnterYourPasswordStackNavigator', { screen: 'E2EEnterYourPasswordView' });
		}
	};

	return (
		<RoomInfoPlaceholder
			testID='room-view-encrypted-room'
			icon='encrypted'
			title={I18n.t('encrypted_room_title', { room_name: roomName.slice(0, 30) })}
			description={I18n.t('encrypted_room_description')}
			actions={
				<>
					<Button title={I18n.t('Enter_E2EE_Password')} onPress={navigate} />
					<Button
						title={I18n.t('Learn_more')}
						type='secondary'
						backgroundColor={colors.surfaceTint}
						onPress={() => Linking.openURL(LEARN_MORE_E2EE_URL)}
					/>
				</>
			}
		/>
	);
};
