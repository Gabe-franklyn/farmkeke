// M-93 Legal (054): every Farmkeke policy, with the website's wording.
import { router } from "expo-router";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { NavRow, PageHead } from "@/components/design/primitives";
import { DDoc } from "@/components/icons/design";
import { LEGAL, type LegalDoc } from "@/content/legal";

const DOCS: LegalDoc[] = ["terms", "privacy", "refunds", "delivery", "acceptable-use", "farmer-terms", "cookies"];

export default function Legal() {
  return (
    <Page brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/account"))}>
      <PageHead title="Terms and policies" />
      <View style={{ marginTop: 18, marginHorizontal: 20 }}>
        {DOCS.map((doc) => (
          <NavRow key={doc} icon={DDoc} iconColor="text" title={LEGAL[doc].title} subtitle={`Updated ${LEGAL[doc].updated}`} onPress={() => router.push(`/legal/${doc}`)} />
        ))}
      </View>
    </Page>
  );
}
