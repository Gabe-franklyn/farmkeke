// F-90 Help and guides (090): the illustrated header and the farmer guides;
// the open one as a heading over its text, the rest as rows with a plus.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { HeaderPage } from "@/components/design/Page";
import { Guidance, Link, T } from "@/components/design/primitives";
import { DCamera, DMinus, DPlus } from "@/components/icons/design";
import { FARMER_GUIDES } from "@/content/farmerHelp";
import { useTheme } from "@/theme/theme";

export default function FarmerHelp() {
  const { c } = useTheme();
  const [open, setOpen] = useState<string | null>(FARMER_GUIDES[0].title);
  return (
    <HeaderPage art="090" navTitle="Grower resources" title={"Farmer\nguides"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}>
      <View style={{ marginTop: 26, marginHorizontal: 20 }}>
        {FARMER_GUIDES.map((g) =>
          open === g.title ? (
            <View key={g.title} style={{ marginBottom: 16 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: true }} onPress={() => setOpen(null)} style={{ flexDirection: "row", alignItems: "center" }}>
                <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
                  {g.title}
                </T>
                <View style={{ marginRight: 10 }}>
                  <DMinus size={20} color={c.text} />
                </View>
              </Pressable>
              <Guidance icon={DCamera} style={{ marginTop: 16 }}>
                {g.body}
              </Guidance>
            </View>
          ) : (
            <Pressable
              key={g.title}
              accessibilityRole="button"
              accessibilityState={{ expanded: false }}
              onPress={() => setOpen(g.title)}
              style={({ pressed }) => ({ minHeight: 64, flexDirection: "row", alignItems: "center", marginLeft: 6, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.rule, opacity: pressed ? 0.7 : 1 })}
            >
              <T size={16} weight={600} lh={21} style={{ flex: 1 }}>
                {g.title}
              </T>
              <View style={{ marginLeft: 12, marginRight: 10 }}>
                <DPlus size={20} color={c.text} />
              </View>
            </Pressable>
          ),
        )}
      </View>
      <Link label="Contact support" onPress={() => router.push("/farm-settings/support")} style={{ alignSelf: "center", marginTop: 20 }} />
    </HeaderPage>
  );
}
