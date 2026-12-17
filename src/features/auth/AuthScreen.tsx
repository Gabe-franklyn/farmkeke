// Layout shared by sign in, create account and reset password (designs 006,
// 007 and 011): the engraved day or night landscape over the assigned curves
// with the editable headline on it, round close (or back) and help controls,
// then the form on the canvas panel that rises over the landscape with a
// 29pt top radius. Sign in and create account switch with the segmented
// control at the top of the panel.
import { router } from "expo-router";
import { countItems, Reveal, Stagger } from "@/components/motion/reveal";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Brand } from "@/components/design/Brand";
import { Link, RoundButton, T, Title } from "@/components/design/primitives";
import { DBack, DClose, DHelp, DLeaf, DRight } from "@/components/icons/design";
import type { ArtworkId } from "@/theme/artwork.generated";
import { useTheme } from "@/theme/theme";
import { closeAuth } from "./navigation";

type Tab = "sign-in" | "create-account";

type Props = {
  /** The artwork assignment for this screen (006, 007 or 011). */
  art: ArtworkId;
  title: string;
  subtitle?: string;
  /** "close" for the first screen of the modal, "back" for later steps. */
  nav?: "close" | "back";
  /** Shows the Sign in / Create account switch at the top of the panel. */
  tab?: Tab;
  /** A small title beside the back control instead of the wordmark (011). */
  navTitle?: string;
  children: ReactNode;
  /** The main action and anything under it. */
  footer: ReactNode;
  /** Pins the footer to the bottom of the screen instead of under the fields (011). */
  pinFooter?: boolean;
};

export function AuthScreen({ art, title, subtitle, nav = "close", tab, navTitle, children, footer, pinFooter = false }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const onNav = nav === "close" ? closeAuth : () => (router.canGoBack() ? router.back() : router.replace("/sign-in"));
  // The landscape fills the top of the screen behind the status bar
  const compact = navTitle !== undefined;

  const header = (
    <Artwork id={art}>
      <View style={{ paddingTop: insets.top }}>
        {compact ? (
          <View style={styles.navRow}>
            <RoundButton icon={nav === "close" ? DClose : DBack} label={nav === "close" ? "Close" : "Back"} onPress={onNav} />
            <T size={16} weight={600} lh={21} style={styles.navTitle} accessibilityRole="header">
              {navTitle}
            </T>
            <RoundButton icon={DHelp} iconSize={21} label="Help" onPress={() => router.push("/help")} />
          </View>
        ) : (
          <View style={styles.controls}>
            <RoundButton size={42} iconSize={21} icon={nav === "close" ? DClose : DBack} label={nav === "close" ? "Close" : "Back"} onPress={onNav} />
            <View pointerEvents="none" style={styles.brand}>
              <Brand width={130} />
            </View>
            <RoundButton size={42} iconSize={21} icon={DHelp} label="Help" onPress={() => router.push("/help")} />
          </View>
        )}
        <Title size={compact ? 34 : 35} style={compact ? styles.titleCompact : styles.title}>
          {title}
        </Title>
      </View>
    </Artwork>
  );

  return (
    <View style={[styles.screen, { backgroundColor: c.canvas }]}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: pinFooter ? 16 : Math.max(insets.bottom, 16) + 16 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Reveal index={0}>{header}</Reveal>
          {compact ? (
            <View style={styles.compactBody}>
              {subtitle !== undefined && (
                <Reveal index={1}>
                  <T size={15} lh={20} color="secondary" style={styles.subtitleCompact}>
                    {subtitle}
                  </T>
                </Reveal>
              )}
              <View style={styles.form}>
                <Stagger from={2}>{children}</Stagger>
              </View>
              {!pinFooter && (
                <Reveal index={2 + countItems(children)} style={styles.footer}>
                  {footer}
                </Reveal>
              )}
            </View>
          ) : (
            <View style={[styles.panel, { backgroundColor: c.canvas }]}>
              {tab !== undefined && (
                <Reveal index={1}>
                  <AccessTabs tab={tab} />
                </Reveal>
              )}
              {subtitle !== undefined && (
                <Reveal index={1}>
                  <T size={15} lh={22} color="secondary" style={styles.subtitle}>
                    {subtitle}
                  </T>
                </Reveal>
              )}
              <View style={styles.form}>
                <Stagger from={2}>{children}</Stagger>
              </View>
              {!pinFooter && (
                <Reveal index={2 + countItems(children)} style={styles.footer}>
                  {footer}
                </Reveal>
              )}
            </View>
          )}
        </ScrollView>
        {pinFooter && (
          <Reveal index={2 + countItems(children)} style={[styles.pinned, { paddingBottom: insets.bottom + 16 }]}>
            {footer}
          </Reveal>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

/** The segmented Sign in / Create account switch. */
function AccessTabs({ tab }: { tab: Tab }) {
  const { c } = useTheme();
  const item = (key: Tab, label: string) => {
    const on = tab === key;
    return (
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={label}
        onPress={() => {
          if (!on) router.replace(key === "sign-in" ? "/sign-in" : "/create-account");
        }}
        style={[styles.segment, on && { backgroundColor: c.card }]}
      >
        <T size={15} weight={600} lh={20} color={on ? "accent" : "secondary"}>
          {label}
        </T>
      </Pressable>
    );
  };
  return (
    <View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: c.soft }]}>
      {item("sign-in", "Sign in")}
      {item("create-account", "Create account")}
    </View>
  );
}

/** Continue as guest, then the row that sends farmers to their phone-and-PIN sign in (006). */
export function SignInExtras() {
  const { c } = useTheme();
  return (
    <View>
      <Link label="Continue as guest" onPress={closeAuth} align="center" style={styles.guest} />
      <View style={[styles.rule, { backgroundColor: c.rule }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Selling on Farmkeke? Sign in with your phone and PIN"
        onPress={() => router.push("/sell/login")}
        style={({ pressed }) => [styles.farmer, pressed && { opacity: 0.7 }]}
      >
        <View style={[styles.farmerIcon, { backgroundColor: c.soft }]}>
          <DLeaf size={20} color={c.accent} />
        </View>
        <View style={styles.fill}>
          <T size={16} weight={600} lh={21}>
            Selling on Farmkeke?
          </T>
          <T size={13} lh={17} color="secondary" style={styles.farmerSub}>
            Sign in with your phone and PIN
          </T>
        </View>
        <DRight size={18} color={c.secondary} />
        <View style={[styles.farmerRule, { backgroundColor: c.rule }]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  scroll: { flexGrow: 1 },
  // 42pt controls 6pt under the safe area, the 130pt wordmark centred at 77
  controls: { height: 42, marginTop: 6, marginHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { position: "absolute", left: 0, right: 0, top: 12, alignItems: "center" },
  title: { marginTop: 13, marginLeft: 20, maxWidth: 260, lineHeight: 38 },
  navRow: { height: 44, marginTop: 2, marginHorizontal: 20, flexDirection: "row", alignItems: "center" },
  navTitle: { flex: 1, marginLeft: 15 },
  titleCompact: { marginTop: 11, marginLeft: 19, maxWidth: 260, lineHeight: 36 },
  // The panel rises 51pt over the 310pt landscape (259 on the frame)
  panel: { marginTop: -51, borderTopLeftRadius: 29, borderTopRightRadius: 29, paddingTop: 21, paddingHorizontal: 20, flexGrow: 1 },
  tabs: { height: 50, borderRadius: 16, padding: 4, flexDirection: "row" },
  segment: { flex: 1, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  subtitle: { marginTop: 18, marginLeft: 1 },
  compactBody: { paddingHorizontal: 20, flexGrow: 1 },
  subtitleCompact: { marginTop: 20, marginLeft: 1 },
  form: { marginTop: 13, gap: 14 },
  footer: { marginTop: 0 },
  pinned: { paddingHorizontal: 20, paddingTop: 12 },
  guest: { marginTop: 20, minHeight: 19 },
  rule: { height: 1, marginTop: 24 },
  farmer: { minHeight: 70, flexDirection: "row", alignItems: "center", gap: 13, paddingRight: 6 },
  farmerIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  farmerSub: { marginTop: 3 },
  farmerRule: { position: "absolute", left: 55, right: 0, bottom: 0, height: 1 },
});
