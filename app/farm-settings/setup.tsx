// F-14 Setup checklist (086): the illustrated header, how far along the farm
// is with a progress bar, and the three steps; done ones on the selection tint.
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { HeaderPage } from "@/components/design/Page";
import { Spinner, T } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DCheck, DLeaf, DRight, DStore, DTruck } from "@/components/icons/design";
import { setupDone } from "@/features/farmer/SetupCard";
import { useFarm } from "@/features/farmer/useFarm";
import { useTheme } from "@/theme/theme";

export default function SetupChecklist() {
  const { c } = useTheme();
  const farm = useFarm();
  const steps: { icon: IconComponent; title: string; body: string; done: boolean; path: string }[] = farm
    ? [
        { icon: DStore, title: "Business profile", body: "Add a farm photo and short description", done: farm.checklist.profile, path: "/farm-settings/profile" },
        { icon: DTruck, title: "Collection settings", body: "Tell us where and when to collect", done: farm.checklist.collection, path: "/farm-settings/fulfilment" },
        { icon: DLeaf, title: "First listing", body: "Photograph, price and submit your produce", done: farm.checklist.firstListing, path: farm.checklist.firstListing ? "/listings" : "/listing/new" },
      ]
    : [];
  const done = farm ? setupDone(farm.checklist) : 0;

  return (
    <HeaderPage art="086" navTitle="Grower checklist" title={"Set up\nyour farm"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}>
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        Complete your profile so buyers can find you.
      </T>
      {farm === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20 }}>
          <T size={20} weight={700} lh={26} ls={-3}>
            {`${done} of 3 complete`}
          </T>
          <View style={{ height: 5, borderRadius: 3, backgroundColor: c.rule, marginTop: 16, overflow: "hidden" }} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 3, now: done }}>
            <View style={{ width: `${(done / 3) * 100}%`, height: 5, borderRadius: 3, backgroundColor: c.action }} />
          </View>
          <View style={{ marginTop: 16, gap: 4 }}>
            {steps.map(({ icon: Icon, title, body, done: ok, path }, i) => (
              <Pressable
                key={title}
                accessibilityRole="button"
                accessibilityState={{ checked: ok }}
                accessibilityLabel={`${title}. ${body}${ok ? ". Done" : ""}`}
                onPress={() => router.push(path)}
                style={({ pressed }) => [
                  { flexDirection: "row", alignItems: "center", minHeight: 70, opacity: pressed ? 0.7 : 1 },
                  ok && { borderRadius: 16, backgroundColor: c.selection, paddingHorizontal: 17 },
                ]}
              >
                {ok ? (
                  <DCheck size={22} color={c.accent} strokeWidth={2.2} />
                ) : (
                  <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
                    <Icon size={20} color={c.accent} />
                  </View>
                )}
                <View style={[{ flex: 1, marginLeft: ok ? 18 : 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", paddingVertical: 12 }, !ok && i < steps.length - 1 && { borderBottomWidth: 1, borderBottomColor: c.rule }]}>
                  <View style={{ flex: 1 }}>
                    <T size={16} weight={600} lh={21}>
                      {title}
                    </T>
                    <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
                      {body}
                    </T>
                  </View>
                  {ok ? (
                    <T size={13} weight={600} lh={17} color="accent">
                      Done
                    </T>
                  ) : (
                    <DRight size={18} color={c.secondary} />
                  )}
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </HeaderPage>
  );
}
