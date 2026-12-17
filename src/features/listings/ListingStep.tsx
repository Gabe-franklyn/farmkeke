// Layout for the add / edit listing steps (F-21 to F-25, F-27; 077–082): the
// back control with "Add listing" and "N of 5", the numbered steps, the 32pt
// step title and its line, the content, and Continue (or Save) with Save as
// draft. Editing one section (F-27) drops the steps and Save returns; the
// delivery section (082) sits under its illustrated header.
import { router } from "expo-router";
import { countItems, Reveal, Stagger } from "@/components/motion/reveal";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderPage } from "@/components/design/Page";
import { Action, Guidance, Link, PageHead, Spinner, T, TopBar } from "@/components/design/primitives";
import { DArrow, DInfo } from "@/components/icons/design";
import { StepRail } from "@/features/sell/SellShell";
import { useTheme } from "@/theme/theme";

export const LISTING_STEPS = [
  { key: "photos", title: "Product photos", short: "Photos" },
  { key: "details", title: "About the produce", short: "Details" },
  { key: "pricing", title: "Price, unit and stock", short: "Price" },
  { key: "fulfilment", title: "Delivery and pickup", short: "Delivery" },
  { key: "preview", title: "Listing preview", short: "Review" },
] as const;

export type ListingStepKey = (typeof LISTING_STEPS)[number]["key"];

type Props = {
  stepKey: ListingStepKey;
  listingId: string;
  /** Editing one section of an existing listing (F-27): no steps, Save returns. */
  editing: boolean;
  intro?: string;
  loading?: boolean;
  banner?: string | null;
  staffNote?: string | null;
  busy: boolean;
  /**
   * Saves this step; return false to stay. "continue" checks the step is
   * complete; "draft" saves whatever is there.
   */
  onSave: (mode: "continue" | "draft") => Promise<boolean>;
  /** Turns Continue off until the step is complete (077 with no photos). */
  ready?: boolean;
  children: ReactNode;
};

export function ListingStep({ stepKey, listingId, editing, intro, loading, banner, staffNote, busy, onSave, ready = true, children }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const index = LISTING_STEPS.findIndex((s) => s.key === stepKey);
  const step = LISTING_STEPS[index]!;
  const next = LISTING_STEPS[index + 1];
  const proceed = async () => {
    if (!(await onSave("continue"))) return;
    if (editing) router.back();
    else if (next) router.push(`/listing/${listingId}/${next.key}`);
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace("/listings"));

  const notes = (
    <>
      {staffNote ? <Guidance icon={DInfo} tone="warning">{`Farmkeke asked for changes: ${staffNote}`}</Guidance> : null}
      {banner ? (
        <T size={14} lh={19} color="danger">
          {banner}
        </T>
      ) : null}
    </>
  );
  const footer = (
    <>
      <Action label={editing ? "Save" : "Continue"} icon={DArrow} loading={busy} disabled={!ready} onPress={() => void proceed()} />
      {!editing ? <Link label="Save as draft" onPress={() => void onSave("draft").then((saved) => saved && router.dismissTo("/listings"))} style={styles.draft} /> : null}
    </>
  );

  // 082: editing delivery and pickup under the illustrated header
  if (editing && stepKey === "fulfilment") {
    return (
      <HeaderPage art="082" navTitle="Edit listing" title={"Delivery\nand pickup"} onBack={back} footer={footer}>
        {intro ? (
          <T size={15} lh={22} color="secondary" style={styles.headerIntro}>
            {intro}
          </T>
        ) : null}
        <View style={styles.headerBody}>
          {notes}
          {loading ? <Spinner style={styles.spinner} /> : children}
        </View>
      </HeaderPage>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.canvas, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Reveal index={0}>
      <TopBar
        onBack={back}
        title={editing ? "Edit listing" : "Add listing"}
        right={
          editing ? undefined : (
            <T size={14} weight={600} lh={19} color="accent">
              {`${index + 1} of ${LISTING_STEPS.length}`}
            </T>
          )
        }
      />
      </Reveal>
      {editing ? null : (
        <Reveal index={1}>
          <StepRail names={LISTING_STEPS.map((s) => s.short)} current={index + 1} />
        </Reveal>
      )}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={[styles.content, { paddingTop: editing ? 0 : 20 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Reveal index={2}>
            <PageHead title={step.title} detail={intro} style={editing ? styles.headEditing : styles.head} />
          </Reveal>
          <View style={styles.body}>
            {notes}
            {loading ? <Spinner style={styles.spinner} /> : <Stagger from={3}>{children}</Stagger>}
          </View>
        </ScrollView>
        <Reveal index={3 + countItems(children)} style={styles.footer}>
          {footer}
        </Reveal>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 24 },
  head: { marginTop: 0 },
  headEditing: { marginTop: 27 },
  body: { marginTop: 22, marginHorizontal: 20, gap: 14 },
  headerIntro: { marginTop: 19, marginHorizontal: 20 },
  headerBody: { marginTop: 18, marginHorizontal: 20, gap: 14 },
  spinner: { marginTop: 30 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 11, gap: 12 },
  draft: { alignSelf: "center", marginTop: 8 },
});
