import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

interface ISplitTouchableStyle {
	// The margin should be applied to the parent component. If set on the inner
	// View it will create an internal margin inside the touchable.
	marginStyles: Pick<
		ViewStyle,
		| 'margin'
		| 'marginBottom'
		| 'marginLeft'
		| 'marginVertical'
		| 'marginHorizontal'
		| 'marginEnd'
		| 'marginRight'
		| 'marginStart'
		| 'marginTop'
	>;
	// The background color and border radius must be applied to the touchable, not
	// the inner View, otherwise the touch opacity animation won't work properly.
	backgroundColor: ViewStyle['backgroundColor'];
	borderRadius: ViewStyle['borderRadius'];
	// Remaining styles that belong on the inner View.
	viewStyle: ViewStyle;
}

export const splitTouchableStyle = (style: StyleProp<ViewStyle>): ISplitTouchableStyle => {
	const flattenedStyle = StyleSheet.flatten(style) || {};
	const {
		borderRadius,
		backgroundColor,
		marginBottom,
		margin,
		marginLeft,
		marginVertical,
		marginHorizontal,
		marginEnd,
		marginRight,
		marginStart,
		marginTop,
		...viewStyle
	} = flattenedStyle;
	const marginStyles = {
		margin,
		marginBottom,
		marginLeft,
		marginVertical,
		marginHorizontal,
		marginEnd,
		marginRight,
		marginStart,
		marginTop
	};
	return { marginStyles, backgroundColor, borderRadius, viewStyle };
};
