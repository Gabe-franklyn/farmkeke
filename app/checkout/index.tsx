// M-39 Contact details (design 025): who the farm and rider should reach. Prefilled from
// the account or the last order on this phone (checkout.contactDefaults). No
// code is sent to the phone.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View, type TextInput } from "react-native";
import { Image } from "expo-image";
import { Action, Field, T } from "@/components/design/primitives";
import { DAccount, DArrow, DMail, DPhone } from "@/components/icons/design";
import { CheckoutShell } from "@/features/checkout/CheckoutShell";
import { formatNaira } from "@/lib/money";
import { useCart } from "@/store/cart";
import { useCheckoutDraft } from "@/features/checkout/draft";
import { displayPhone, validPhone } from "@/lib/phone";
import { isEmail } from "@/lib/session";
import { useTheme } from "@/theme/theme";

type Errors = Partial<Record<"name" | "phone" | "email", string>>;

export default function Contact() {
  const { c } = useTheme();
  const lines = useCart((s) => s.lines);
  const viewer = useQuery(api.users.viewer);
  const defaults = useQuery(api.checkout.contactDefaults, {});
  const saved = useCheckoutDraft((s) => s.contact);
  const patch = useCheckoutDraft((s) => s.patch);
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<Errors>({});
  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const signedIn = viewer != null && !viewer.isGuest;

  // Fill only what's still empty, once the defaults arrive.
  const filled = useRef(false);
  useEffect(() => {
    if (!defaults || filled.current) return;
    filled.current = true;
    setForm((f) => ({
      name: f.name || defaults.name || "",
      phone: f.phone || (defaults.phone ? displayPhone(defaults.phone) : ""),
      email: f.email || defaults.email || "",
    }));
  }, [defaults]);

  const set = (k: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const next = () => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Enter your full name so the rider knows who to ask for.";
    if (!validPhone(form.phone))
      e.phone = form.phone.trim()
        ? "That doesn't look like a Nigerian mobile number. Check it, e.g. 0803 123 4567."
        : "Enter your phone number so the farm and rider can reach you.";
    if (form.email.trim() && !isEmail(form.email)) e.email = "Check the email address, e.g. name@example.com.";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    patch({ contact: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() } });
    router.push("/checkout/method");
  };

  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
  const itemsTotal = lines.reduce((n, l) => n + l.priceKobo * l.quantity, 0);
  const farms = [...new Set(lines.map((l) => l.farmName))];

  return (
    <CheckoutShell
      step={1}
      title="Who’s receiving this order?"
      subtitle="Your farmer or rider may need to reach you."
      footer={<Action label="Continue" icon={DArrow} onPress={next} />}
    >
      {viewer !== undefined && !signedIn ? (
        <Pressable accessibilityRole="link" onPress={() => router.push("/sign-in")} style={[styles.signIn, { backgroundColor: c.selection }]}>
          <DAccount size={20} color={c.accent} />
          <T size={14} weight={500} lh={19} numberOfLines={1} style={styles.flex}>
            Have an account? Check out faster
          </T>
          <T size={14} weight={600} lh={19} color="accent">
            Sign in
          </T>
        </Pressable>
      ) : null}
      <View>
        <View style={[styles.group, { backgroundColor: c.card, borderColor: errors.name || errors.phone ? c.danger : c.rule }]}>
          <Field
            bare
            icon={DAccount}
            iconSize={21}
            label="Full name"
            valueSize={17}
            placeholder="Amaka Obi"
            value={form.name}
            onChangeText={set("name")}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
            style={styles.groupRow}
          />
          <View style={[styles.groupRule, { backgroundColor: c.rule }]} />
          <Field
            ref={phoneRef}
            bare
            icon={DPhone}
            iconSize={21}
            label="Phone number"
            valueSize={17}
            placeholder="0803 123 4567"
            value={form.phone}
            onChangeText={set("phone")}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            style={styles.groupRow}
          />
        </View>
        <T size={14} lh={21} color={errors.name || errors.phone ? "danger" : "secondary"} style={styles.groupHelp} accessibilityLiveRegion="polite">
          {errors.name ?? errors.phone ?? "We’ll text order updates to this number. No verification needed."}
        </T>
      </View>
      <Field
        ref={emailRef}
        icon={DMail}
        label="Email (optional)"
        placeholder="amaka@example.com"
        value={form.email}
        onChangeText={set("email")}
        error={errors.email}
        helper="For receipts and order updates."
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={next}
        style={styles.email}
      />
      {lines.length > 0 ? (
        <View style={[styles.preview, { backgroundColor: c.soft }]}>
          <View style={styles.faces}>
            {lines.slice(0, 2).map((l, i) => (
              <View key={`${l.listingId}:${l.unitId}`} style={[styles.face, { backgroundColor: c.card, left: i * 35 }]}>
                {l.imageUrl ? <Image source={{ uri: l.imageUrl }} style={styles.facePhoto} contentFit="cover" /> : <View style={[styles.facePhoto, { backgroundColor: c.selection }]} />}
              </View>
            ))}
          </View>
          <View style={styles.flex}>
            <T size={16} weight={600} lh={21}>
              {`${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            </T>
            <T size={13} weight={500} lh={17} color="secondary" numberOfLines={1} style={styles.previewFarm}>
              {farms.length === 1 ? farms[0] : `${farms.length} farms`}
            </T>
          </View>
          <T size={17} weight={700} lh={23}>
            {formatNaira(itemsTotal)}
          </T>
        </View>
      ) : null}
      {viewer !== undefined && !signedIn ? (
        <T size={13} lh={18} color="secondary" style={styles.note}>
          Your order is remembered on this phone. Only this phone can report a problem with it, unless you save an account after ordering.
        </T>
      ) : null}
    </CheckoutShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  signIn: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 15 },
  group: { borderRadius: 20, borderWidth: 1, paddingVertical: 4 },
  groupRow: { paddingVertical: 14 },
  groupRule: { height: 1, marginLeft: 54, marginRight: 16 },
  groupHelp: { marginTop: 11, marginLeft: 1 },
  email: { marginTop: 10 },
  preview: { marginTop: 44, height: 79, borderRadius: 20, flexDirection: "row", alignItems: "center", paddingLeft: 14, paddingRight: 18, gap: 16 },
  faces: { width: 88, height: 53 },
  face: { position: "absolute", top: 0, width: 53, height: 53, borderRadius: 27, alignItems: "center", justifyContent: "center" },
  facePhoto: { width: 49, height: 49, borderRadius: 25 },
  previewFarm: { marginTop: 4 },
  note: { marginTop: 4, paddingHorizontal: 2 },
});
