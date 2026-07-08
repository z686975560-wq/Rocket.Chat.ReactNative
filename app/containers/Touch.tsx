import React from 'react';
import { RectButton, type RectButtonProps } from 'react-native-gesture-handler';
import { View, type ViewStyle, type StyleProp, type AccessibilityActionEvent, type AccessibilityActionInfo } from 'react-native';
import { withKeyboardFocus } from 'react-native-external-keyboard';

import { useTheme } from '../theme';
import { splitTouchableStyle } from '../lib/methods/helpers';

export interface ITouchProps extends RectButtonProps {
	children: React.ReactNode;
	accessible?: boolean;
	accessibilityLabel?: string;
	accessibilityHint?: string;
	accessibilityActions?: AccessibilityActionInfo[];
	onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
	testID?: string;
	rectButtonStyle?: StyleProp<ViewStyle>;
	disabled?: boolean;
}

const KeyboardRectButton = withKeyboardFocus(RectButton);

const Touch = React.forwardRef<any, ITouchProps>(
	(
		{
			children,
			onPress,
			underlayColor,
			accessible,
			accessibilityLabel,
			accessibilityHint,
			accessibilityActions,
			onAccessibilityAction,
			style,
			rectButtonStyle,
			disabled,
			...props
		},
		ref
	) => {
		const { colors } = useTheme();
		const { marginStyles, backgroundColor, borderRadius, viewStyle } = splitTouchableStyle(style);
		return (
			<KeyboardRectButton
				ref={ref}
				onPress={onPress}
				activeOpacity={1}
				underlayColor={underlayColor || colors.surfaceNeutral}
				rippleColor={colors.surfaceNeutral}
				focusable={!disabled}
				canBeFocused={!disabled}
				style={[rectButtonStyle, marginStyles, { backgroundColor, borderRadius }]}
				{...props}
				enabled={!disabled}>
				<View
					accessible={accessible}
					accessibilityRole={props.accessibilityRole}
					accessibilityLabel={accessibilityLabel}
					accessibilityHint={accessibilityHint}
					accessibilityActions={accessibilityActions}
					onAccessibilityAction={onAccessibilityAction}
					style={viewStyle}>
					{children}
				</View>
			</KeyboardRectButton>
		);
	}
);

export default Touch;
