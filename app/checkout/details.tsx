// M-34 Delivery address (design 027) (with M-35's drop-off pin) or the pickup summary,
// depending on M-33. Delivery has no time slot: the shopper can say when
// suits them in the note, and staff agree the time with the rider when they
// price the delivery. The bill (delivery and pickup alike) comes by email
// and text, so guests give an email here if they didn't at the contact step.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Action, Field, NavRow, T, ts } from "@/components/design/primitives";
import { DArrow, DCard, DDown, DHome, DMail, DPin, DStore } from "@/components/icons/design";
import { CheckoutShell } from "@/features/checkout/CheckoutShell";
import { useCheckoutDraft, type CheckoutDraft } from "@/features/checkout/draft";
import { groupByFarm, useQuote } from "@/features/checkout/useQuote";
import { PinPicker } from "@/features/maps/PinPicker";
import { formatHours } from "@/lib/hours";
import { formatNaira } from "@/lib/money";
import { isEmail } from "@/lib/session";
import { useTheme } from "@/theme/theme";

export default function Details() {
  const fulfilment = useCheckoutDraft((s) => s.fulfilment);
  return fulfilment === "pickup" ? <PickupDetails /> : <DeliveryDetails />;
}


type Errors = Partial<Record<"street" | "landmark" | "email", string>>;

function DeliveryDetails() {
  const { c } = useTheme();
  const { quote, area } = useQuote("delivery");
  const viewer = useQuery(api.users.viewer);
  const signedIn = viewer != null && !viewer.isGuest;
  const saved = useQuery(api.addresses.list, signedIn ? {} : "skip");
  const draft = useCheckoutDraft();
  const [addr, setAddr] = useState<CheckoutDraft["address"]>(draft.address);
  const [email, setEmail] = useState(draft.contact.email);
  const needsEmail = viewer !== undefined && !signedIn && !draft.contact.email.trim();
  const [errors, setErrors] = useState<Errors>({});
  const landmarkRef = useRef<TextInput>(null);

  // Saved addresses in the chosen area, default first
  const inArea = (saved ?? []).filter((a) => a.serviceAreaId === area?.serviceAreaId);
  // Signed in with a saved address here and nothing typed yet: use it (once, when they arrive)
  const [prefilled, setPrefilled] = useState(false);
  if (!prefilled && saved !== undefined) {
    setPrefilled(true);
    const match = inArea[0];
    if (match && !addr.street) use(match);
  }
  function use(a: (typeof inArea)[number]) {
    setAddr((x) => ({ ...x, street: a.street, landmark: a.landmark, note: x.note || a.directions || "", latitude: a.latitude, longitude: a.longitude }));
    setErrors({});
  }

  const set = (k: "street" | "landmark" | "note") => (value: string) => {
    setAddr((a) => ({ ...a, [k]: value }));
    if (k !== "note" && errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const next = () => {
    const e: Errors = {};
    if (!addr.street.trim()) e.street = "Enter your street address, e.g. 12 Wetheral Road.";
    if (!addr.landmark.trim()) e.landmark = "Add a landmark near you, so the rider finds you first time.";
    if (needsEmail && !isEmail(email)) e.email = "Add your email so we can send your bill, e.g. ada@example.com.";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (!area) return router.push({ pathname: "/choose-area", params: { from: "checkout" } });
    draft.patch({
      address: { ...addr, street: addr.street.trim(), landmark: addr.landmark.trim() },
      ...(needsEmail ? { contact: { ...draft.contact, email: email.trim() } } : {}),
    });
    router.push("/checkout/review");
  };

  return (
    <CheckoutShell step={3} title="Where should we deliver?" footer={<Action label="Continue" icon={DArrow} onPress={next} />}>
      {inArea.map((a) => {
        const chosen = a.street === addr.street && a.landmark === addr.landmark;
        return (
          <Pressable
            key={a._id}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen }}
            accessibilityLabel={`${a.street}, ${a.landmark}`}
            onPress={() => use(a)}
            style={[styles.saved, { backgroundColor: chosen ? c.selection : c.soft }]}
          >
            <DHome size={22} color={c.text} />
            <View style={styles.flex}>
              <T size={16} weight={600} lh={21} numberOfLines={1}>
                {a.street}
              </T>
              <T size={13} lh={17} color="secondary" numberOfLines={1} style={styles.savedSub}>
                {a.landmark}
              </T>
            </View>
            {chosen ? (
              <T size={13} weight={600} lh={17} color="accent">
                Saved
              </T>
            ) : null}
          </Pressable>
        );
      })}

      <Field icon={DPin} label="Street address" placeholder="12 Wetheral Road" value={addr.street} onChangeText={set("street")} error={errors.street} autoComplete="street-address" returnKeyType="next" onSubmitEditing={() => landmarkRef.current?.focus()} />
      <Field ref={landmarkRef} icon={DPin} label="Nearest landmark" placeholder="Opposite the filling station" value={addr.landmark} onChangeText={set("landmark")} error={errors.landmark} returnKeyType="next" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Area: ${area ? `${area.name}, ${area.state}` : "not chosen"}. Change area`}
        onPress={() => router.push({ pathname: "/choose-area", params: { from: "checkout" } })}
        style={[styles.area, { backgroundColor: c.card, borderColor: c.rule }]}
      >
        <DPin size={20} color={c.accent} />
        <View style={styles.flex}>
          <T size={13} weight={600} lh={17} color="secondary">
            Area
          </T>
          <T size={15} weight={500} lh={20} style={styles.areaValue}>
            {area ? `${area.name}, ${area.state}` : "Choose your area"}
          </T>
        </View>
        <DDown size={20} color={c.text} />
      </Pressable>
      <PinPicker
        value={addr.latitude !== undefined && addr.longitude !== undefined ? { latitude: addr.latitude, longitude: addr.longitude } : undefined}
        onChange={(coords) => setAddr((x) => ({ ...x, latitude: coords.latitude, longitude: coords.longitude }))}
      />
      <View style={[styles.note, { backgroundColor: c.card, borderColor: c.rule }]}>
        <T size={13} weight={600} lh={17} color="secondary">
          Rider note (optional)
        </T>
        <TextInput
          value={addr.note}
          onChangeText={set("note")}
          maxLength={200}
          multiline
          placeholder="Blue gate. Please call on arrival."
          placeholderTextColor={c.placeholder}
          selectionColor={c.accent}
          accessibilityLabel="Rider note (optional)"
          style={[ts(15, 500, 20), styles.noteInput, { color: c.text }]}
        />
      </View>
      {needsEmail ? (
        <Field
          icon={DMail}
          label="Email for your bill"
          placeholder="ada@example.com"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
          }}
          error={errors.email}
          helper="We’ll also text it to your phone."
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      ) : null}
      <View style={[styles.guidance, { backgroundColor: c.soft }]}>
        <DCard size={19} color={c.accent} />
        <T size={14} lh={21} style={styles.flex}>
          {`Nothing to pay now. Your products cost ${formatNaira(quote?.itemsTotalKobo ?? 0)}. We add delivery after the farm accepts.`}
        </T>
      </View>
    </CheckoutShell>
  );
}

function PickupDetails() {
  const { quote, lines } = useQuote("pickup");
  const farms = groupByFarm(lines);
  const quoted = new Map((quote?.farms ?? []).map((f) => [f.farmId as string, f]));
  const many = farms.length > 1;
  const viewer = useQuery(api.users.viewer);
  const signedIn = viewer != null && !viewer.isGuest;
  const draft = useCheckoutDraft();
  // The bill goes out once the farm accepts: guests need an email to get it
  const [email, setEmail] = useState(draft.contact.email);
  const [emailError, setEmailError] = useState<string | undefined>();
  const needsEmail = viewer !== undefined && !signedIn && !draft.contact.email.trim();
  const next = () => {
    if (needsEmail) {
      if (!isEmail(email)) return setEmailError("Add your email so we can send your bill, e.g. ada@example.com.");
      draft.patch({ contact: { ...draft.contact, email: email.trim() } });
    }
    router.push("/checkout/review");
  };
  return (
    <CheckoutShell
      step={3}
      title={`Collect from the ${many ? "farms" : "farm"}`}
      subtitle={`Nothing to pay now. Once the ${many ? "farms accept" : "farm accepts"}, we send your bill, and you have 12 hours to pay. When ${many ? "each order is" : "your order is"} ready, we send the farm’s address and your 4-digit pickup code. You have 3 days to collect.`}
      footer={<Action label="Continue" icon={DArrow} onPress={next} />}
    >
      {needsEmail ? (
        <Field
          icon={DMail}
          label="Email for your bill"
          placeholder="ada@example.com"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (emailError) setEmailError(undefined);
          }}
          error={emailError}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          helper="We’ll also text it to your phone."
        />
      ) : null}
      <View>
        {farms.map((g, i) => {
          const f = quoted.get(g.farmId);
          const hours = f?.collectionHours && f.collectionHours.length > 0 ? `Hands over orders: ${formatHours(f.collectionHours)}` : undefined;
          return (
            <NavRow
              key={g.farmId}
              icon={DStore}
              title={g.farmName}
              subtitle={[f?.collectionArea, hours].filter(Boolean).join(" • ") || (quote === undefined ? "…" : undefined)}
              last={i === farms.length - 1}
            />
          );
        })}
      </View>
    </CheckoutShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  saved: { minHeight: 70, borderRadius: 18, flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 18 },
  savedSub: { marginTop: 3 },
  area: { minHeight: 72, borderRadius: 17, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 13, paddingLeft: 17, paddingRight: 18 },
  areaValue: { marginTop: 6 },
  note: { minHeight: 118, borderRadius: 17, borderWidth: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  noteInput: { marginTop: 6, flex: 1, minHeight: 60, padding: 0, textAlignVertical: "top", ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}) },
  guidance: { borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
});
