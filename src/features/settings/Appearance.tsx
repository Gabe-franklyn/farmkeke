// Appearance: follow the phone (System), or always Light or Dark. The choice
// is kept on this phone (store/prefs) and applied at once by ThemeController,
// without leaving the screen.
import { useState } from "react";
import { View } from "react-native";
import { NavRow, T } from "@/components/design/primitives";
import { DAppearance } from "@/components/icons/design";
import { BottomSheet, ListGroup, RadioRow } from "@/components/ui";
import { usePrefs, type ThemePreference } from "@/store/prefs";

const CHOICES: { key: ThemePreference; title: string; subtitle: string }[] = [
  { key: "system", title: "System", subtitle: "Match your phone's setting" },
  { key: "light", title: "Light", subtitle: "Always light" },
  { key: "dark", title: "Dark", subtitle: "Always dark" },
];

/** The settings row and its chooser. */
export function AppearanceRow({ last = false }: { last?: boolean }) {
  const theme = usePrefs((s) => s.theme);
  const setTheme = usePrefs((s) => s.setTheme);
  const [open, setOpen] = useState(false);
  const current = CHOICES.find((c) => c.key === theme) ?? CHOICES[0]!;
  return (
    <>
      <NavRow icon={DAppearance} title="Appearance" subtitle={current.key === "system" ? "System: matches your phone" : current.title} onPress={() => setOpen(true)} last={last} />
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
          Appearance
        </T>
        <View accessibilityRole="radiogroup">
          <ListGroup>
            {CHOICES.map((c) => (
              <RadioRow
                key={c.key}
                title={c.title}
                subtitle={c.subtitle}
                selected={theme === c.key}
                onPress={() => {
                  setTheme(c.key);
                  setOpen(false);
                }}
              />
            ))}
          </ListGroup>
        </View>
      </BottomSheet>
    </>
  );
}
