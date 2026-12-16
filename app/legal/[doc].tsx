// M-93 One legal document, shown as a readable page in the app. The wording
// is the website's (src/content/legal/), so both always match. Look: 055.
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Fragment } from "react";
import { Linking, View } from "react-native";
import { Page } from "@/components/design/Page";
import { Guidance, PageHead, T } from "@/components/design/primitives";
import { DGuide } from "@/components/icons/design";
import { WEBSITE } from "@/content/help";
import { LEGAL, isLegalDoc, type LegalBlock } from "@/content/legal";

// Text uses two marks only: **bold** and [label](href), as on the website
const MARK = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function openLink(href: string) {
  const doc = /^\/legal\/([a-z-]+)$/.exec(href)?.[1];
  if (isLegalDoc(doc)) router.push(`/legal/${doc}`);
  else void Linking.openURL(href.startsWith("/") ? `${WEBSITE}${href}` : href);
}

function Inline({ text }: { text: string }) {
  return text.split(MARK).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <T key={i} size={16} weight={600} lh={24}>
          {part.slice(2, -2)}
        </T>
      );
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link)
      return (
        <T key={i} size={16} weight={600} lh={24} color="accent" accessibilityRole="link" style={{ textDecorationLine: "underline" }} onPress={() => openLink(link[2])}>
          {link[1]}
        </T>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Block({ block }: { block: LegalBlock }) {
  if ("p" in block)
    return (
      <T size={16} lh={24}>
        <Inline text={block.p} />
      </T>
    );
  return (
    <View style={{ gap: 6 }}>
      {block.ul.map((item, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 10 }}>
          <T size={16} lh={24}>
            •
          </T>
          <T size={16} lh={24} style={{ flex: 1 }}>
            <Inline text={item} />
          </T>
        </View>
      ))}
    </View>
  );
}

export default function LegalDocument() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  if (!isLegalDoc(doc)) return <Redirect href="/legal" />;
  const entry = LEGAL[doc];

  return (
    <Page brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/legal"))}>
      <PageHead title={entry.title} detail={`Updated ${entry.updated}`} />
      <Guidance icon={DGuide} style={{ marginTop: 25, marginHorizontal: 20 }}>
        <Inline text={entry.short.replace(/^\*\*In short:\*\*\s*/, "").replace(/^[a-z]/, (ch) => ch.toUpperCase())} />
      </Guidance>
      {entry.sections.map((s, i) => (
        <View key={s.id} style={{ marginTop: 24, marginHorizontal: 20, gap: 14 }}>
          <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
            {`${String(i + 1).padStart(2, "0")}   ${s.title}`}
          </T>
          {s.blocks.map((b, j) => (
            <Block key={j} block={b} />
          ))}
        </View>
      ))}
      <T size={13} lh={18} color="secondary" style={{ marginTop: 24, marginHorizontal: 20 }}>
        Also at {WEBSITE.replace("https://", "")}/legal/{doc}
      </T>
    </Page>
  );
}
