import { useTheme } from "@/src/context/ThemeContext";
import { defaultViewStyles } from "@style/components.styling";
import { getThemeColors } from "@style/theme";
import { StyleProp, View, ViewProps, ViewStyle } from "react-native";

type Props = {
  style?: StyleProp<ViewStyle>;
  padding?: boolean;
  children: React.ReactNode;
} & ViewProps;

const DefaultView = ({ style, padding = true, children, ...props }: Props) => {
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);

  return (
    <View 
      style={[
        defaultViewStyles.view, 
        { backgroundColor: themeColors.background },
        padding && defaultViewStyles.viewPadding, 
        style
      ]} 
      {...props}
    >
      {children}
    </View>
  );
};

export default DefaultView;