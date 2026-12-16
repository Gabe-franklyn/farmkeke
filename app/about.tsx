// M-97 About (053): the wordmark over the illustrated header, the app
// version and where it's made, links to the website and email, and the
// photo credits (the full list with licences opens in a sheet).
import * as Application from "expo-application";
import { router } from "expo-router";
import { useState } from "react";
import { Linking, View } from "react-native";
import { Brand } from "@/components/design/Brand";
import { Receipt } from "@/components/design/order";
import { HeaderPage } from "@/components/design/Page";
import { Link, NavRow, T } from "@/components/design/primitives";
import { DMail, DStore } from "@/components/icons/design";
import { BottomSheet } from "@/components/ui";
import { INFO_EMAIL, WEBSITE } from "@/content/help";
import { LICENCE_URL, PHOTO_CREDITS, UNSPLASH_URL } from "@/content/photoCredits";
import { APP_VERSION } from "@/features/system/AppGate";

export default function About() {
  const build = Application.nativeBuildVersion;
  const [credits, setCredits] = useState(false);
  const authors = PHOTO_CREDITS.map((p) => p.author);
  const names = `${authors.slice(0, -1).join(", ")} and ${authors[authors.length - 1]}`;
  return (
    <HeaderPage
      art="053"
      navTitle="About the app"
      title="Farmkeke"
      titleNode={<Brand width={210} style={{ marginTop: 22, marginLeft: 22 }} />}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/account"))}
    >
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        From the farm, directly to your home.
      </T>
      <Receipt
        dense
        rows={[
          { label: "App version", value: build ? `${APP_VERSION} (${build})` : APP_VERSION },
          { label: "Made in", value: "Owerri, Nigeria" },
        ]}
        style={{ marginTop: 18, marginHorizontal: 20 }}
      />
      <View style={{ marginTop: 10, marginHorizontal: 20 }}>
        <NavRow icon={DStore} iconColor="text" title={`Visit ${WEBSITE.replace("https://", "")}`} subtitle="Shop on the web" onPress={() => void Linking.openURL(WEBSITE)} />
        <NavRow icon={DMail} iconColor="text" title="Email us" subtitle={INFO_EMAIL} onPress={() => void Linking.openURL(`mailto:${INFO_EMAIL}`)} />
      </View>
      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 26, marginHorizontal: 20 }}>
        Photo credits
      </T>
      <T size={14} lh={21} color="secondary" style={{ marginTop: 12, marginHorizontal: 21 }}>
        {`Original app photography • ${names} via Wikimedia Commons (CC BY-SA 4.0). Produce photos from Unsplash.`}
      </T>
      <Link label="View licences and credits" onPress={() => setCredits(true)} style={{ alignSelf: "center", marginTop: 22 }} />
      <T size={14} lh={21} color="secondary" style={{ marginTop: 16, marginHorizontal: 21 }}>
        Farmkeke is a brand of Farmhaul Technologies Ltd (RC 9920885).
      </T>

      <BottomSheet visible={credits} onClose={() => setCredits(false)}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
          Licences and credits
        </T>
        {PHOTO_CREDITS.map((p) => (
          <T key={p.url} size={14} lh={20} color="secondary" accessibilityRole="link" onPress={() => void Linking.openURL(p.url)}>
            <T size={14} weight={600} lh={20}>
              {p.title}
            </T>
            {` by ${p.author}, via Wikimedia Commons, `}
            <T size={14} weight={600} lh={20} color="accent" onPress={() => void Linking.openURL(LICENCE_URL)}>
              {p.licence}
            </T>
          </T>
        ))}
        <T size={14} lh={20} color="secondary">
          Produce photos from{" "}
          <T size={14} weight={600} lh={20} color="accent" onPress={() => void Linking.openURL(UNSPLASH_URL)}>
            Unsplash
          </T>
          .
        </T>
      </BottomSheet>
    </HeaderPage>
  );
}
