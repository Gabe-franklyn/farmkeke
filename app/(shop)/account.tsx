// M-80 Account (design 018) and M-81 Account as a guest (097), with M-94
// Sign out: the basket header with who you are, shortcuts, settings rows,
// the help cards and rows, Sell on Farmkeke, then sign out and delete.
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { Stagger } from "@/components/motion/reveal";
import { AppearanceRow } from "@/features/settings/Appearance";
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Action, Eyebrow, Link, LinkRow, NavRow, RoundButton, SectionHead, T, TabHeader, Title } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DAccount, DBell, DChat, DDoc, DGuide, DHeart, DHelp, DInfo, DLock, DOrders, DPin, DRight, DSupport } from "@/components/icons/design";
import { BottomSheet, PressableScale, Skeleton } from "@/components/ui";
import { SellingEntry } from "@/features/farmer/SellingEntry";
import { APP_VERSION } from "@/features/system/AppGate";
import { useSignOut } from "@/lib/session";
import { useTheme } from "@/theme/theme";

const SELLER = REDESIGN_PHOTOS.seller;

export default function Account() {
  const viewer = useQuery(api.users.viewer);
  const signOut = useSignOut();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const signedIn = viewer !== undefined && viewer !== null && !viewer.isGuest;

  if (viewer === undefined) {
    return (
      <SafeAreaView edges={["top"]} style={styles.screen}>
        <AccountTop />
        <View style={styles.basket}>
          <Skeleton height={156} radius={18} />
        </View>
      </SafeAreaView>
    );
  }
  if (!signedIn) return <GuestAccount />;
  return (
    <>
      <SignedInAccount viewer={viewer} onSignOut={() => setConfirmSignOut(true)} />
      <SignOutSheet visible={confirmSignOut} onClose={() => setConfirmSignOut(false)} onConfirm={() => void signOut()} />
    </>
  );
}

/** The wordmark row with the alerts button. */
function AccountTop() {
  return (
    <TabHeader
      brandWidth={128}
      right={<RoundButton icon={DBell} size={43} iconSize={21} surface="soft" label="Notifications" onPress={() => router.push("/notifications")} />}
      style={styles.top}
    />
  );
}

/** The basket region (Orbits) with the copy on its left. */
function BasketHeader({ art, children }: { art: "018" | "097"; children: React.ReactNode }) {
  return (
    <Artwork id={art} style={styles.basket}>
      <View style={styles.basketCopy}>{children}</View>
    </Artwork>
  );
}

function Shortcut({ icon: Icon, label, onPress }: { icon: IconComponent; label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.shortcut, { opacity: pressed ? 0.7 : 1 }]}>
      <Icon size={22} color={c.accent} />
      <T size={14} weight={600} lh={19} style={styles.shortcutLabel}>
        {label}
      </T>
    </Pressable>
  );
}

/** The two help cards: Messages (selection) and Contact support (warm). */
function HelpCards() {
  const { c } = useTheme();
  const card = (icon: IconComponent, title: string, sub: string, tone: string, onPress: () => void) => {
    const Icon = icon;
    return (
      <PressableScale accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} onPress={onPress} style={[styles.helpCard, { backgroundColor: tone }]}>
        <View style={styles.helpCardTop}>
          <Icon size={24} color={c.accent} />
          <DRight size={16} color={c.text} />
        </View>
        <T size={15} weight={600} lh={20} style={styles.helpCardTitle}>
          {title}
        </T>
        <T size={13} lh={17} color="secondary" style={styles.helpCardSub}>
          {sub}
        </T>
      </PressableScale>
    );
  };
  return (
    <View style={styles.helpCards}>
      {card(DChat, "Messages", "Chat with farmers", c.selection, () => router.push("/messages"))}
      {card(DSupport, "Contact support", "Talk to our team", c.warning, () => router.push("/support"))}
    </View>
  );
}

function HelpRows() {
  return (
    <View style={styles.helpRows}>
      <LinkRow icon={DHelp} title="Help and FAQ" subtitle="Orders, delivery and payments" onPress={() => router.push("/help")} />
      <LinkRow icon={DGuide} title="How Farmkeke works" subtitle="Ordering, pickup and buyer protection" onPress={() => router.push("/how-it-works")} />
      <LinkRow icon={DDoc} title="Terms and policies" subtitle="Privacy, refunds and disputes" onPress={() => router.push("/legal")} />
      <LinkRow icon={DInfo} title="About Farmkeke" subtitle={`Version ${APP_VERSION}`} onPress={() => router.push("/about")} />
    </View>
  );
}

/** Sell on Farmkeke: the seller photo under a dark fade, with the apply button. */
function SellCard() {
  return (
    <View>
      <View style={styles.sell}>
        <Image source={preloaded(SELLER)} contentFit="cover" style={styles.sellPhoto} accessible={false} />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(16, 38, 25, 0.9)", "rgba(16, 38, 25, 0.9)", "rgba(16, 38, 25, 0)"]}
          locations={[0, 0.64, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.sellFade}
        />
        <T size={20} weight={700} lh={26} ls={-3} color="#FFFFFF" accessibilityRole="header" style={styles.sellTitle}>
          Sell on Farmkeke
        </T>
        <T size={13} weight={500} lh={19} color="#FFFFFF" style={styles.sellCopy}>
          We collect from your farm and pay you after buyers confirm delivery.
        </T>
        <PressableScale accessibilityRole="button" accessibilityLabel="Apply as a farmer" onPress={() => router.push("/sell")} style={styles.sellButton}>
          <T size={15} weight={600} lh={20} color="#1E3B16" numberOfLines={1} adjustsFontSizeToFit align="center">
            Apply as a farmer
          </T>
        </PressableScale>
      </View>
      <View style={styles.sellLinks}>
        <Link label="Already a farmer? Log in" size={13} onPress={() => router.push("/sell/login")} />
        <Link label="Terms apply" size={13} weight={500} color="secondary" onPress={() => router.push("/farm-settings/terms")} />
      </View>
    </View>
  );
}

/** Selling: the card for someone who hasn't applied; otherwise their application or farmer-mode row. */
function Selling() {
  const application = useQuery(api.farmerApplications.mine);
  const farm = useQuery(api.farms.mine);
  if (application === undefined || farm === undefined) return <Skeleton height={157} radius={22} />;
  if (farm === null && application === null) return <SellCard />;
  return <SellingEntry />;
}

/** M-80. Also drawn by /dev/account. */
export function SignedInAccount({
  viewer,
  onSignOut,
}: {
  viewer: { name: string | null; email: string | null; phone: string | null; photoUrl?: string | null };
  addresses?: number;
  onSignOut: () => void;
}) {
  const { c } = useTheme();
  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <AccountTop />
        <BasketHeader art="018">
          <Eyebrow color="gold">Your account</Eyebrow>
          <T size={28} weight={700} lh={31} ls={-3} numberOfLines={2} accessibilityRole="header" style={styles.name}>
            {viewer.name ?? "Your account"}
          </T>
          <T size={13} weight={500} lh={17} color="secondary" numberOfLines={1} style={styles.contact}>
            {viewer.email ?? viewer.phone ?? ""}
          </T>
        </BasketHeader>

        <View style={[styles.shortcuts, { backgroundColor: c.soft }]}>
          <Shortcut icon={DOrders} label="Orders" onPress={() => router.navigate("/orders")} />
          <View style={[styles.shortcutRule, { backgroundColor: c.rule }]} />
          <Shortcut icon={DHeart} label="Saved" onPress={() => router.push("/saved")} />
          <View style={[styles.shortcutRule, { backgroundColor: c.rule }]} />
          <Shortcut icon={DPin} label="Addresses" onPress={() => router.push("/settings/addresses")} />
        </View>

        <SectionHead title="Settings" link="Edit profile" onLink={() => router.push("/settings/edit-profile")} style={styles.settingsHead} />
        <View style={styles.settings}>
          <NavRow icon={DAccount} title="Profile" subtitle="Photo, email and phone" onPress={() => router.push("/settings/edit-profile")} />
          <NavRow icon={DLock} title="Login details" subtitle="Password and sign-in" onPress={() => router.push("/settings/login-details")} />
          <NavRow icon={DBell} title="Notifications" subtitle="Choose what we send" onPress={() => router.push("/settings/notifications")} />
          <AppearanceRow last />
        </View>

        <SectionHead title="Help and support" style={styles.helpHead} />
        <HelpCards />
        <HelpRows />

        <View style={styles.selling}>
          <Selling />
        </View>

        <Link label="Sign out" onPress={onSignOut} align="center" style={styles.signOut} />
        <Link label="Delete account" color="danger" onPress={() => router.push("/settings/delete-account")} align="center" style={styles.delete} />
        {__DEV__ ? <Link label="Component gallery" color="secondary" onPress={() => router.push("/dev/gallery")} align="center" style={styles.delete} /> : null}
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

function SignOutSheet({ visible, onClose, onConfirm }: { visible: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.sheetTitle}>
        Sign out of Farmkeke?
      </T>
      <T size={14} lh={19} color="secondary">
        Your orders and saved addresses stay in your account. You can still shop as a guest.
      </T>
      <Action
        label="Sign out"
        variant="danger"
        onPress={() => {
          onClose();
          onConfirm();
        }}
        style={styles.sheetAction}
      />
      <Action label="Stay signed in" variant="quiet" onPress={onClose} style={styles.sheetQuiet} />
    </BottomSheet>
  );
}

/** M-81 (design 097): welcome, sign in or create an account, help, and Sell on Farmkeke. */
function GuestAccount() {
  const { c } = useTheme();
  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <AccountTop />
        <BasketHeader art="097">
          <Eyebrow color="gold">Your account</Eyebrow>
          <Title size={28} style={styles.guestTitle}>
            {"Welcome,\nguest"}
          </Title>
          <T size={13} weight={500} lh={19} color="secondary" style={styles.guestCopy}>
            Sign in for faster checkout, saved addresses and order tracking.
          </T>
        </BasketHeader>
        <View style={styles.guestButtons}>
          <Action label="Sign in" height={47} onPress={() => router.push("/sign-in")} style={styles.guestButton} />
          <Action label="Create account" variant="soft" height={47} onPress={() => router.push("/create-account")} style={styles.guestButton} />
        </View>
        <View style={styles.guestAppearance}>
          <AppearanceRow last />
        </View>
        <SectionHead title="Help and support" style={styles.guestHelpHead} />
        <HelpCards />
        <HelpRows />
        <View style={styles.selling}>
          <SellCard />
        </View>
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  guestAppearance: { marginTop: 14, marginHorizontal: 20 },
  screen: { flex: 1 },
  scroll: { paddingBottom: 24 },
  top: { marginTop: 3 },
  basket: { marginTop: 9, marginHorizontal: 20 },
  basketCopy: { paddingTop: 21, paddingLeft: 17, width: 230 },
  name: { marginTop: 14, marginLeft: -1 },
  contact: { marginTop: 11 },
  shortcuts: { marginTop: 15, marginHorizontal: 20, height: 86, borderRadius: 18, flexDirection: "row", alignItems: "center" },
  shortcut: { flex: 1, alignItems: "center", justifyContent: "center", height: 86 },
  shortcutLabel: { marginTop: 11 },
  shortcutRule: { width: 1, height: 49 },
  settingsHead: { marginTop: 24, marginHorizontal: 20 },
  settings: { marginTop: 9, marginHorizontal: 20 },
  helpHead: { marginTop: 14, marginHorizontal: 20 },
  helpCards: { marginTop: 16, marginHorizontal: 20, flexDirection: "row", gap: 12 },
  helpCard: { flex: 1, height: 98, borderRadius: 18, paddingHorizontal: 14, paddingTop: 11 },
  helpCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingRight: 1 },
  helpCardTitle: { marginTop: 10 },
  helpCardSub: { marginTop: 3 },
  helpRows: { marginTop: 12, marginHorizontal: 20 },
  selling: { marginTop: 16, marginHorizontal: 20 },
  sell: { minHeight: 157, paddingBottom: 14, borderRadius: 22, overflow: "hidden", backgroundColor: "#1E3B16" },
  sellPhoto: { position: "absolute", top: 0, bottom: 0, left: -95, width: 488 },
  sellFade: { position: "absolute", left: 0, top: 0, bottom: 0, width: 282 },
  sellTitle: { marginTop: 13, marginLeft: 16 },
  sellCopy: { marginTop: 7, marginLeft: 16, width: "62%", maxWidth: 210 },
  sellButton: { marginTop: 15, marginLeft: 16, alignSelf: "flex-start", minWidth: 164, maxWidth: "80%", paddingHorizontal: 16, minHeight: 44, borderRadius: 17, backgroundColor: "#A9D654", alignItems: "center", justifyContent: "center" },
  sellLinks: { marginTop: 18, paddingHorizontal: 2, flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
  signOut: { marginTop: 32 },
  delete: { marginTop: 24 },
  sheetTitle: { marginTop: 12 },
  sheetAction: { marginTop: 8 },
  sheetQuiet: { marginBottom: 4 },
  guestTitle: { marginTop: 14, lineHeight: 31 },
  guestCopy: { marginTop: 10 },
  guestButtons: { marginTop: 22, marginHorizontal: 20, flexDirection: "row", gap: 11 },
  guestButton: { flex: 1, paddingHorizontal: 12 },
  guestHelpHead: { marginTop: 26, marginHorizontal: 20 },
});
