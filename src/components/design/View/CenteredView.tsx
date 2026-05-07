import DefaultView from "@design/View/DefaultView";
import { centeredViewStyles } from "@style/components.styling";
import { StyleProp, ViewProps, ViewStyle } from "react-native";

type Props = {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
} & ViewProps;

const CenteredView = ({ children, style, ...props }: Props) => {
  return (
    <DefaultView padding={false} style={[centeredViewStyles.view, style]} {...props}>
      {children}
    </DefaultView>
  );
};

export default CenteredView;