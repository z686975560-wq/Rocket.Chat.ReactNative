import React from 'react';
import { Text, View } from 'react-native';

import { type TActionSheetOptionsItem, useActionSheet } from '../../../containers/ActionSheet';
import { CustomIcon } from '../../../containers/CustomIcon';
import * as List from '../../../containers/List';
import I18n from '../../../i18n';
import { useTheme } from '../../../theme';
import styles from '../../ListPicker.styles';
import { type TAlertDisplayType } from '..';

type TOPTIONS = { label: string; value: TAlertDisplayType; description: string | null }[];

interface IBaseParams {
	value: TAlertDisplayType;
	onChangeValue: (value: TAlertDisplayType) => void;
}

const ListPicker = ({
	value,
	title,
	onChangeValue
}: {
	title: string;
} & IBaseParams) => {
	const { showActionSheet, hideActionSheet } = useActionSheet();
	const { colors } = useTheme();

	const OPTIONS: TOPTIONS = [
		{
			label: I18n.t('A11y_appearance_toasts'),
			value: 'TOAST' as TAlertDisplayType,
			description: I18n.t('A11y_appearance_toast_dismissed_automatically')
		},
		{
			label: I18n.t('A11y_appearance_dialogs'),
			value: 'DIALOG' as TAlertDisplayType,
			description: I18n.t('A11y_appearance_dialog_require_manual_dismissal')
		}
	];

	const option = OPTIONS.find(option => option.value === value) || OPTIONS[0];

	const getOptions = (): TActionSheetOptionsItem[] =>
		OPTIONS.map(i => ({
			title: i.label,
			subtitle: i?.description || undefined,
			accessibilityLabel: `${i.label}. ${i?.description || ''}. ${
				option?.value === i.value ? I18n.t('Checked') : I18n.t('Unchecked')
			}`,
			onPress: () => {
				hideActionSheet();
				onChangeValue(i.value);
			},
			right: option?.value === i.value ? () => <CustomIcon name={'check'} size={20} color={colors.strokeHighlight} /> : undefined
		}));

	const openOptions = () => {
		const options = getOptions();
		showActionSheet({ options });
	};
	return (
		<List.Item
			accessibilityLabel={`${title}. ${option?.label}`}
			onPress={openOptions}
			title={() => (
				<View style={styles.leftTitleContainer}>
					<Text style={[styles.leftTitle, { color: colors.fontDefault }]}>{title}</Text>
				</View>
			)}
			right={() => (
				<View style={styles.rightTitleContainer}>
					<Text style={[styles.rightTitle, { color: colors.fontInfo }]}>{option?.label}</Text>
				</View>
			)}
			rightContainerStyle={styles.rightContainer}
			additionalAccessibilityLabel={option?.label}
		/>
	);
};

export default ListPicker;
