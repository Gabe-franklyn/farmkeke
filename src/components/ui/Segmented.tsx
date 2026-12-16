// Two or three equal tabs (redesign 006/007 switch): a soft track with the
// chosen tab on a card-coloured pill, its label in the accent colour.
import { Pressable, StyleSheet, View } from "react-native";
import { T } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";

type Option<T extends string> = { value: T; label: string };

export function Segmented<V extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly Option<V>[];
  value: V;
  onChange: (value: V) => void;
}) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.track, { backgroundColor: c.soft }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={[styles.option, on && { backgroundColor: c.card }]}
          >
            <T size={15} weight={600} lh={20} color={on ? "accent" : "secondary"} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 50, borderRadius: 16, padding: 4, flexDirection: "row" },
  option: { flex: 1, borderRadius: 17, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
});
