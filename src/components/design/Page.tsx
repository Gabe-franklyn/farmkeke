// A redesign page: the top bar (wordmark or title, round back or close),
// scrolling content that rises with the keyboard, and an optional footer
// pinned 11pt above the home indicator (actions sit at y 825–887 on 932pt
// references).
// Motion: the page reveals top to bottom the first time it opens: the top bar,
// each content block in order, then the footer (components/motion/reveal.tsx).
import type { ReactNode } from "react";
import { countItems, Reveal, Stagger } from "@/components/motion/reveal";
import { KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { ArtworkId } from "@/theme/artwork.generated";
import { Artwork } from "./Artwork";
import { useTheme } from "@/theme/theme";
import { Title, TopBar } from "./primitives";

export function Page({
  onBack,
  back = "back",
  brand = false,
  title,
  right,
  footer,
  children,
  contentStyle,
  scroll = true,
}: {
  onBack?: () => void;
  back?: "back" | "close";
  brand?: boolean;
  /** Title beside the back control (when there's no wordmark). */
  title?: string;
  right?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
}) {
  const { c } = useTheme();
  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
        <TopBar onBack={onBack} back={back} brand={brand} title={title} right={right} />
      </Reveal>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {scroll ? (
          <ScrollView contentContainerStyle={[{ paddingBottom: 24, flexGrow: 1 }, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Stagger from={1}>{children}</Stagger>
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, contentStyle]}>
            <Stagger from={1}>{children}</Stagger>
          </View>
        )}
        {footer ? (
          <Reveal index={1 + countItems(children)} style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 11, gap: 12 }}>
            {footer}
          </Reveal>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/**
 * A page under an illustrated header (035, 039, 049, 052, 053…): the
 * landscape runs behind the status bar with the top bar and a 34pt title over
 * it; content scrolls below and the footer stays pinned.
 */
export function HeaderPage({
  art,
  navTitle,
  title,
  titleNode,
  onBack,
  back = "back",
  footer,
  children,
  contentStyle,
}: {
  art: ArtworkId;
  navTitle?: string;
  title: string;
  /** Drawn in place of the title text (the wordmark on 053); title stays the accessible name. */
  titleNode?: ReactNode;
  onBack?: () => void;
  back?: "back" | "close";
  footer?: ReactNode;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingBottom: insets.bottom }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={[{ paddingBottom: 24, flexGrow: 1 }, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Reveal index={0}>
          <Artwork id={art}>
            <View style={{ paddingTop: insets.top }}>
              <TopBar title={navTitle} onBack={onBack} back={back} />
              {titleNode ? (
                <View accessible accessibilityRole="header" accessibilityLabel={title}>
                  {titleNode}
                </View>
              ) : (
                <Title size={34} style={{ marginTop: 11, marginHorizontal: 19, maxWidth: 230, lineHeight: 36 }}>
                  {title}
                </Title>
              )}
            </View>
          </Artwork>
          </Reveal>
          <Stagger from={1}>{children}</Stagger>
        </ScrollView>
        {footer ? (
          <Reveal index={1 + countItems(children)} style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 11, gap: 12 }}>
            {footer}
          </Reveal>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}
