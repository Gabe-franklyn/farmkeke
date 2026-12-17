// The illustrated state (account created, link expired, empty lists, payment
// failed…): the assigned artwork in its 330pt region, a 54pt status badge
// overlapping the art's faded lower edge, an eyebrow, the title and message,
// and the actions pinned at the bottom.
// Motion: the art, badge, eyebrow, title, message and actions reveal top to
// bottom; the badge scales in, and a success tick lands with a success buzz.
import type { ReactNode } from "react";
import { SuccessPop } from "@/components/motion/feedback";
import { Reveal } from "@/components/motion/reveal";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import type { IconComponent } from "@/components/icons";
import { DArrow, DCheck } from "@/components/icons/design";
import type { ArtworkId } from "@/theme/artwork.generated";
import { useTheme } from "@/theme/theme";
import { Artwork } from "./Artwork";
import { Action, Eyebrow, Link, T, Title, TopBar } from "./primitives";

export type BadgeTone = "action" | "warm";

/** The 54pt round status mark: the action colour, or warm (amber) for waits and problems. */
export function StatusBadge({ icon: Icon, tone = "action", style }: { icon: IconComponent; tone?: BadgeTone; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const warm = tone === "warm";
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.badge, { backgroundColor: warm ? c.warning : c.action }, style]}
    >
      <Icon size={25} color={warm ? c.gold : c.onAction} />
    </View>
  );
}

type StateBodyProps = {
  art: ArtworkId;
  icon: IconComponent;
  tone?: BadgeTone;
  eyebrow: string;
  title: string;
  message?: ReactNode;
  /** Anything under the message (a notice, a code). */
  children?: ReactNode;
  /** Gap between the navigation row and the art region (25pt on most screens). */
  artTop?: number;
};

/** The art, badge, eyebrow, title and message of an illustrated state. */
export function IllustratedState({ art, icon, tone, eyebrow, title, message, children, artTop = 25 }: StateBodyProps) {
  return (
    <View>
      <Reveal index={1}>
        <Artwork id={art} style={[styles.art, { marginTop: artTop }]} />
      </Reveal>
      {/* The badge sits at 400 on the frame: 60pt below the region's top edge of 130… */}
      <SuccessPop delay={90} buzz={icon === DCheck && tone !== "warm"} style={styles.badgePlace}>
        <StatusBadge icon={icon} tone={tone} />
      </SuccessPop>
      <Reveal index={2}>
        <Eyebrow style={styles.eyebrow}>{eyebrow}</Eyebrow>
        <Title size={32} style={styles.title}>
          {title}
        </Title>
      </Reveal>
      <Reveal index={3}>
        {typeof message === "string" ? (
          <T size={15} lh={22} color="secondary" style={styles.message}>
            {message}
          </T>
        ) : (
          message
        )}
      </Reveal>
      {children ? <Reveal index={4}>{children}</Reveal> : null}
    </View>
  );
}

type Props = StateBodyProps & {
  onBack?: () => void;
  back?: "back" | "close";
  /** The main action (57pt, arrow on the right unless another icon is given). */
  action?: { label: string; onPress: () => void; icon?: IconComponent | null; loading?: boolean; disabled?: boolean };
  /** A centred text link under the action ("Back to sign in"). */
  link?: { label: string; onPress: () => void };
  /** Replaces the default action area. */
  footer?: ReactNode;
  edges?: Edge[];
};

/** A full illustrated state screen with the wordmark navigation row. */
export function StateScreen({ onBack, back = "back", action, link, footer, edges = ["top", "bottom"], ...body }: Props) {
  const { c } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
        <TopBar brand onBack={onBack} back={back} />
      </Reveal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <IllustratedState {...body} />
      </ScrollView>
      <Reveal index={5}>
      {footer ?? (
        <View style={[styles.footer, link !== undefined && styles.footerWithLink]}>
          {action !== undefined && (
            <Action
              label={action.label}
              icon={action.icon === null ? undefined : (action.icon ?? DArrow)}
              onPress={action.onPress}
              loading={action.loading}
              disabled={action.disabled}
            />
          )}
          {link !== undefined && <Link label={link.label} onPress={link.onPress} align="center" style={styles.link} />}
        </View>
      )}
      </Reveal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  art: { marginHorizontal: -20 },
  badge: { width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center" },
  // …so it overlaps the art by 60pt and stands 22pt in from the margin
  badgePlace: { marginTop: -60, marginLeft: 22, alignSelf: "flex-start" },
  eyebrow: { marginTop: 16, marginLeft: 1, lineHeight: 13 },
  title: { marginTop: 15 },
  message: { marginTop: 11, marginLeft: 1, maxWidth: 372 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  footerWithLink: { paddingBottom: 20 },
  link: { marginTop: 20, minHeight: 19 },
});
