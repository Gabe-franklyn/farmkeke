// The redesign's wordmark: the supplied transparent two-tone vectors, the
// dark-ink version on light canvases and the light version on dark ones.
import { View, type StyleProp, type ViewStyle } from "react-native";
import BrandDark from "../../../assets/redesign/brand/Farmkeke-Dark.svg";
import BrandLight from "../../../assets/redesign/brand/Farmkeke-Light.svg";
import { useScheme } from "@/theme/theme";

const ASPECT = 82 / 448;

/** 130 x 24 in the headers of the reference frames. */
export function Brand({ width = 130, style, on }: { width?: number; style?: StyleProp<ViewStyle>; on?: "light" | "dark" }) {
  const scheme = useScheme();
  const surface = on ?? scheme;
  const Mark = surface === "dark" ? BrandDark : BrandLight;
  return (
    <View style={style} accessible accessibilityRole="image" accessibilityLabel="Farmkeke">
      <Mark width={width} height={width * ASPECT} />
    </View>
  );
}
