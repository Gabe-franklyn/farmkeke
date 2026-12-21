// F-91 Contact support (farmer; 091): in-app conversations with Farmkeke
// support (the shared support screens, side "farm"), email, or call.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { Linking, View } from "react-native";
import { HeaderPage } from "@/components/design/Page";
import { NavRow, T } from "@/components/design/primitives";
import { DChat, DMail, DSupport } from "@/components/icons/design";
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_TEL } from "@/content/help";
import { phoneContact } from "@/lib/phoneContact";

export default function FarmerSupport() {
  const farm = useQuery(api.farms.mine);
  const subject = encodeURIComponent(`Farm support${farm ? `: ${farm.name}` : ""}`);
  return (
    <HeaderPage art="091" navTitle="Help centre" title={"Grower\nsupport"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}>
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        Questions about applications, listings, orders or payments?
      </T>
      <View style={{ marginTop: 14, marginHorizontal: 20 }}>
        <NavRow compact icon={DChat} title="Message Farmkeke" subtitle="Start a private support conversation" onPress={() => router.push({ pathname: "/support", params: { side: "farm" } })} />
        <NavRow compact icon={DMail} title="Email us" subtitle={SUPPORT_EMAIL} onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`)} />
        <NavRow compact icon={DSupport} title="Call or WhatsApp" subtitle={`${SUPPORT_PHONE} · Mon–Sat, 8 am–8 pm`} onPress={phoneContact(SUPPORT_PHONE_TEL)?.call} />
      </View>
    </HeaderPage>
  );
}
