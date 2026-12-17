// M-64 Pickup code (033): a collection pass for the farmer to read or scan,
// with the farm, the order and the collect-by day on top, the QR code on a
// white box (kept clear in both themes), a perforation, the four digits,
// then where and when to collect and a note on when to share the code.
import { router, useLocalSearchParams } from "expo-router";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DLock, DPin } from "@/components/icons/design";
import { Link, Spinner, T, TopBar } from "@/components/design/primitives";
import { dayLabel } from "@/features/orders/format";
import { PickupQr } from "@/features/orders/PickupQr";
import { useOrder } from "@/features/orders/useOrder";
import { formatHours } from "@/lib/hours";
import { useTheme } from "@/theme/theme";

export default function PickupCode() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const access = useOrder(id);
  const o = access.state === "ok" ? access.order : null;
  const code = o?.pickupCode ?? null;
  const f = o?.collectFrom ?? null;
  const close = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/order/[id]", params: { id: id ?? "" } }));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar onBack={close} title="Farm pickup" right={<Link label="Close" onPress={close} />} />
      </Reveal>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 27, paddingBottom: 40 }}>
        <Stagger from={1}>
        {access.state === "loading" ? (
          <Spinner style={{ marginTop: 80 }} />
        ) : !o || !code ? (
          <T size={15} lh={21} color="secondary" align="center" style={{ marginTop: 40 }}>
            There's no pickup code on this order yet. We'll send it when the farm has your order ready.
          </T>
        ) : (
          <>
            <View style={{ backgroundColor: c.soft, borderRadius: 27, paddingTop: 23, paddingBottom: 30, overflow: "hidden" }}>
              <T size={24} weight={700} lh={32} ls={-3} align="center" style={{ paddingHorizontal: 20 }}>
                {o.farmName}
              </T>
              <T size={14} weight={500} lh={19} color="secondary" align="center" style={{ marginTop: 7, paddingHorizontal: 20 }}>
                {[o.number, o.collectBy ? `Collect by ${dayLabel(o.collectBy)}` : null].filter(Boolean).join("   ·   ")}
              </T>
              <View style={{ alignSelf: "center", marginTop: 25, width: 236, height: 236, borderRadius: 22, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: c.rule, alignItems: "center", justifyContent: "center" }}>
                <PickupQr code={code} size={196} />
              </View>
              <View style={{ marginTop: 6, height: 30, justifyContent: "center" }}>
                <View style={{ position: "absolute", left: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: c.canvas }} />
                <View style={{ position: "absolute", right: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: c.canvas }} />
                <View style={{ marginHorizontal: 18, flexDirection: "row", justifyContent: "space-between", overflow: "hidden" }}>
                  {Array.from({ length: 26 }, (_, i) => (
                    <View key={i} style={{ width: 8, height: 1, backgroundColor: c.rule }} />
                  ))}
                </View>
              </View>
              <T size={14} weight={500} lh={19} color="secondary" align="center" style={{ marginTop: 7 }}>
                Your pickup code
              </T>
              <T
                size={39}
                weight={700}
                lh={43}
                ls={28}
                color="accent"
                align="center"
                style={{ marginTop: 13, paddingLeft: 11 }}
                accessibilityLabel={`Pickup code ${code.split("").join(" ")}`}
              >
                {code}
              </T>
            </View>
            {f ? (
              <View style={{ flexDirection: "row", marginTop: 21, minHeight: 70 }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, marginTop: 14, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
                  <DPin size={20} color={c.text} />
                </View>
                <View style={{ flex: 1, marginLeft: 13, paddingTop: 13, paddingBottom: 13, borderBottomWidth: 1, borderBottomColor: c.rule }}>
                  <T size={16} weight={600} lh={21}>
                    {[f.address, f.lga].filter(Boolean).join(", ") || f.farmName}
                  </T>
                  {f.hours && f.hours.length > 0 ? (
                    <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
                      {formatHours(f.hours)}
                    </T>
                  ) : f.state ? (
                    <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
                      {f.state}
                    </T>
                  ) : null}
                </View>
              </View>
            ) : null}
            <View style={{ flexDirection: "row", marginTop: 19, padding: 13, paddingLeft: 14, borderRadius: 15, backgroundColor: c.warning }}>
              <DLock size={19} color={c.gold} />
              <T size={14} lh={21} color="gold" style={{ flex: 1, marginLeft: 12 }}>
                Only share this code when collecting. Entering it confirms the farm handed you the order.
              </T>
            </View>
          </>
        )}
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}
