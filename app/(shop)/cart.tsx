// M-30 / M-31 Cart (designs 016 and 099): each farm with its items, steppers,
// Remove and the farm's subtotal, then the checkout with the items total. The cart is checked against the server
// (api.checkout.quote); anything that changed shows in M-32 before checkout.
import { api } from "@convex/_generated/api";
import { Stagger } from "@/components/motion/reveal";
import { RollingNumber } from "@/components/motion/feedback";
import { useQuery } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, IconWell, Link, RoundButton, Rule, T, TabHeader } from "@/components/design/primitives";
import { IllustratedState } from "@/components/design/StateScreen";
import { DArrow, DCart, DHelp, DMinus, DPlus, DStore, DTruck } from "@/components/icons/design";
import { CartChangesSheet, type CartChange } from "@/features/cart/CartChangesSheet";
import { useShopContext } from "@/features/shop/useShopContext";
import { formatNaira } from "@/lib/money";
import { quoteItems, useCart, type CartLine } from "@/store/cart";
import { showToast } from "@/store/toast";
import { useTheme } from "@/theme/theme";

type Key = { listingId: string; unitId: string };
const keyOf = (l: Key) => `${l.listingId}:${l.unitId}`;

export default function Cart() {
  const { c } = useTheme();
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const restore = useCart((s) => s.restore);
  const replace = useCart((s) => s.replace);
  const { serviceAreaId } = useShopContext();
  const quote = useQuery(api.checkout.quote, lines.length > 0 ? { items: quoteItems(lines), ...(serviceAreaId ? { serviceAreaId } : {}) } : "skip");
  const [showChanges, setShowChanges] = useState(false);

  const back = () => router.navigate("/home");

  if (lines.length === 0) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
        <ScrollView contentContainerStyle={styles.emptyBody} showsVerticalScrollIndicator={false}>
          <Stagger from={1}>
          <TabHeader
            brandWidth={120}
            right={<RoundButton icon={DHelp} size={42} iconSize={21} surface="soft" label="Help" onPress={() => router.push("/help")} />}
            style={styles.emptyHeader}
          />
          <IllustratedState
            art="099"
            artTop={25}
            icon={DCart}
            eyebrow="Your cart"
            title="Your cart is empty"
            message="Fresh produce from nearby farms is just a few taps away."
          />
          <Action label="Start shopping" icon={DArrow} onPress={back} style={styles.emptyAction} />
          </Stagger>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const changes: CartChange[] = quote?.changes ?? [];
  const serverLine = new Map((quote?.farms ?? []).flatMap((f) => f.lines.map((l) => [keyOf(l), l] as const)));
  const farmInfo = new Map((quote?.farms ?? []).map((f) => [f.farmId as string, f]));
  const priceOf = (l: CartLine) => serverLine.get(keyOf(l))?.priceKobo ?? l.priceKobo;

  // Lines grouped by farm, in the order they were first added.
  const groups: { farmId: string; farmName: string; lines: CartLine[] }[] = [];
  for (const l of lines) {
    const g = groups.find((x) => x.farmId === l.farmId);
    if (g) g.lines.push(l);
    else groups.push({ farmId: l.farmId, farmName: l.farmName, lines: [l] });
  }
  const itemsTotal = lines.reduce((s, l) => s + priceOf(l) * l.quantity, 0);

  // Server-corrected lines; items no longer for sale drop out.
  const update = () => {
    if (!quote) return;
    replace(
      lines.flatMap((l) => {
        const s = serverLine.get(keyOf(l));
        return s ? [{ ...l, priceKobo: s.priceKobo, quantity: s.quantity, stock: s.stock, minOrder: s.minOrder, imageUrl: s.imageUrl ?? l.imageUrl }] : [];
      }),
    );
    setShowChanges(false);
  };

  const checkout = () => {
    if (changes.length > 0) setShowChanges(true);
    else router.push("/checkout");
  };

  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <TabHeader
          title="Shopping cart"
          brandWidth={125}
          titleGap={35}
          right={
            <T size={14} weight={600} lh={19} color="secondary">
              {`${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            </T>
          }
          style={styles.header}
        />
        {changes.length > 0 && (
          <Pressable accessibilityRole="button" onPress={() => setShowChanges(true)} style={[styles.changed, { backgroundColor: c.warning }]}>
            <T size={14} weight={500} lh={19} color="gold" style={styles.flex}>
              {changes.length === 1 ? "1 item has" : `${changes.length} items have`} changed since you added {changes.length === 1 ? "it" : "them"}
            </T>
            <T size={14} weight={700} lh={19} color="gold">
              Review
            </T>
          </Pressable>
        )}
        {groups.map((g) => {
          const info = farmInfo.get(g.farmId);
          const subtotal = g.lines.reduce((s, l) => s + priceOf(l) * l.quantity, 0);
          return (
            <View key={g.farmId} style={styles.group}>
              <View style={styles.farm}>
                <IconWell icon={DStore} size={42} tone="soft" iconColor="accent" iconSize={20} />
                <View style={styles.flex}>
                  <T size={16} weight={600} lh={21} numberOfLines={1}>
                    {g.farmName}
                  </T>
                  {info ? (
                    <T size={13} lh={17} color="secondary" numberOfLines={1} style={styles.farmArea}>
                      {info.farmArea}
                    </T>
                  ) : null}
                </View>
                <Link label="View farm" size={13} onPress={() => router.push(`/farm/${g.farmId}`)} style={styles.viewFarm} />
                <Rule style={styles.farmRule} />
              </View>
              {g.lines.map((l) => {
                const price = priceOf(l);
                const photo = serverLine.get(keyOf(l))?.imageUrl ?? l.imageUrl;
                const min = Math.max(1, l.minOrder);
                const max = Math.max(l.stock, l.quantity);
                return (
                  <View key={keyOf(l)} style={styles.item}>
                    {photo ? (
                      <Image source={{ uri: photo }} style={[styles.thumb, { backgroundColor: c.soft }]} contentFit="cover" />
                    ) : (
                      <View style={[styles.thumb, { backgroundColor: c.soft }]} />
                    )}
                    <View style={styles.flex}>
                      <T size={18} weight={600} lh={24} numberOfLines={1} style={styles.itemName}>
                        {l.name}
                      </T>
                      <T size={15} weight={500} lh={20} color="secondary" style={styles.itemPrice}>
                        {`${formatNaira(price)} / ${l.unitSingular}`}
                      </T>
                      <View style={styles.controls}>
                        <View style={[styles.stepper, { backgroundColor: c.soft }]}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Fewer ${l.name}`}
                            disabled={l.quantity <= min}
                            hitSlop={6}
                            onPress={() => setQuantity(l, l.quantity - 1)}
                            style={[styles.step, l.quantity <= min && styles.stepOff]}
                          >
                            <DMinus size={20} color={c.text} />
                          </Pressable>
                          <RollingNumber value={l.quantity} style={styles.qty}>
                            <T size={16} weight={600} lh={21} align="center" accessibilityLabel={`${l.quantity} ${l.unitSingular}`}>
                              {String(l.quantity)}
                            </T>
                          </RollingNumber>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`More ${l.name}`}
                            disabled={l.quantity >= max}
                            hitSlop={6}
                            onPress={() => setQuantity(l, l.quantity + 1)}
                            style={[styles.step, l.quantity >= max && styles.stepOff]}
                          >
                            <DPlus size={20} color={c.text} />
                          </Pressable>
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${l.name}`}
                          hitSlop={10}
                          onPress={() => {
                            const index = lines.indexOf(l);
                            remove(l);
                            showToast({ message: `${l.name} removed`, tone: "info", action: { label: "Undo", onPress: () => restore(l, index) } });
                          }}
                        >
                          <T size={13} weight={500} lh={17} color="danger">
                            Remove
                          </T>
                        </Pressable>
                      </View>
                    </View>
                    <Rule style={styles.itemRule} />
                  </View>
                );
              })}
              <View style={[styles.receipt, { backgroundColor: c.soft }]}>
                <T size={14} weight={600} lh={19} style={styles.flex} numberOfLines={1}>
                  {groups.length > 1 ? `${g.farmName} subtotal` : "Farm subtotal"}
                </T>
                <T size={18} weight={700} lh={24}>
                  {formatNaira(subtotal)}
                </T>
              </View>
            </View>
          );
        })}
        <View style={[styles.guidance, { backgroundColor: c.soft }]}>
          <DTruck size={19} color={c.accent} />
          <T size={14} lh={19} style={styles.flex}>
            You’ll choose delivery or pickup at checkout.
          </T>
        </View>
        <Action label={`Checkout   ·   ${formatNaira(itemsTotal)}`} icon={DArrow} onPress={checkout} style={styles.checkout} />
        </Stagger>
      </ScrollView>

      <CartChangesSheet
        visible={showChanges}
        changes={changes}
        lineFor={(c) => lines.find((l) => keyOf(l) === keyOf(c))}
        onUpdate={update}
        onClose={() => setShowChanges(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  emptyBody: { paddingHorizontal: 20, paddingBottom: 24 },
  emptyHeader: { marginHorizontal: 0, marginTop: 4 },
  emptyAction: { marginTop: 37 },
  header: { marginHorizontal: 0, marginTop: 15 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  changed: { marginTop: 16, flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 15 },
  group: { marginTop: 26 },
  viewFarm: { alignSelf: "center" },
  farm: { minHeight: 70, flexDirection: "row", alignItems: "center", gap: 13 },
  farmArea: { marginTop: 3 },
  farmRule: { position: "absolute", left: 55, right: 0, bottom: 0 },
  item: { flexDirection: "row", gap: 16, paddingTop: 19, paddingBottom: 18 },
  thumb: { width: 110, height: 123, borderRadius: 18 },
  itemName: { marginTop: 5 },
  itemPrice: { marginTop: 6 },
  controls: { marginTop: 21, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingRight: 5 },
  stepper: { width: 126, height: 42, borderRadius: 21, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  step: { width: 24, height: 42, alignItems: "center", justifyContent: "center" },
  stepOff: { opacity: 0.35 },
  qty: { flex: 1 },
  itemRule: { position: "absolute", left: 0, right: 0, bottom: 0 },
  receipt: { marginTop: 22, height: 60, borderRadius: 17, flexDirection: "row", alignItems: "center", paddingLeft: 16, paddingRight: 17, gap: 12 },
  guidance: { marginTop: 14, minHeight: 46, borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  checkout: { marginTop: 25 },
});
