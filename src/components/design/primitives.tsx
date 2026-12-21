// Building blocks of the Dec 2026 redesign (Farmkeke-Design-v3). Measurements
// are logical points from the layer files: 20pt side margins, 44pt round
// header controls, 57pt actions, 72pt boxed fields with the label inside,
// Inter at 400/500/600/700 with negative tracking given as a percentage of
// the font size.
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useShake } from "@/components/motion/feedback";
import { tapFeedback } from "@/lib/haptics";
import { duration, ease } from "@/theme/motion";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import type { IconComponent } from "@/components/icons";
import { DBack, DBell, DClose, DEye, DFilter, DInfo, DRight, DSearch } from "@/components/icons/design";
import { PressableScale } from "@/components/ui/PressableScale";
import { fonts } from "@/theme/typography";
import { palettes, useTheme, type Palette } from "@/theme/theme";
import { Brand } from "./Brand";

export type Weight = 400 | 500 | 600 | 700;

const family: Record<Weight, string> = {
  400: fonts.regular,
  500: fonts.medium,
  600: fonts.semibold,
  700: fonts.bold,
};

/** Text style from the layer values: size, weight, line height and tracking in % of the size. */
export function ts(size: number, weight: Weight = 400, lineHeight?: number, tracking = -0.8): TextStyle {
  return {
    fontFamily: family[weight],
    fontSize: size,
    // Inter needs room for descenders even on tightly spaced headings.
    lineHeight: Math.max(lineHeight ?? Math.round(size * 1.33), Math.ceil(size * 1.25)),
    letterSpacing: (size * tracking) / 100,
  };
}

type ToneName = keyof Palette;

export type TProps = TextProps & {
  size?: number;
  weight?: Weight;
  lh?: number;
  /** Tracking in % of the font size (layers: ls). */
  ls?: number;
  /** A palette token or a literal colour. */
  color?: ToneName | (string & {});
  align?: "left" | "center" | "right";
};

/** Text in the redesign's type: Inter, tight tracking, palette colours. */
export function T({ size = 15, weight = 400, lh, ls = -0.8, color = "text", align, style, ...rest }: TProps) {
  const { c } = useTheme();
  const resolved = (c as Record<string, string>)[color] ?? color;
  // Apply the same font metrics to stylesheet overrides and inline props.
  const { fontSize = size, lineHeight = lh, ...overrides } = StyleSheet.flatten(style) ?? {};
  return (
    <RNText
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[ts(fontSize, weight, lineHeight, ls), { color: resolved }, align !== undefined && { textAlign: align }, overrides]}
    />
  );
}

/** Small uppercase label above a title ("YOUR LOCATION"). */
export function Eyebrow({ children, color = "accent", style }: { children: ReactNode; color?: ToneName | (string & {}); style?: StyleProp<TextStyle> }) {
  return (
    <T size={10} weight={700} lh={14} ls={12} color={color} style={[{ textTransform: "uppercase" }, style]} accessibilityRole="header">
      {children}
    </T>
  );
}

/** Large page title aligned to its container's content margin. */
export function Title({ children, size = 37, style, color = "text" }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle>; color?: ToneName | (string & {}) }) {
  return (
    <T size={size} weight={700} lh={Math.ceil(size * 1.25)} ls={-3} color={color} accessibilityRole="header" style={style}>
      {children}
    </T>
  );
}

/** The 44pt round header control (back, close, help) on the card colour. */
export function RoundButton({
  icon: Icon = DBack,
  label,
  onPress,
  size = 44,
  iconSize = 22,
  badge = 0,
  alert = false,
  style,
  surface = "card",
}: {
  icon?: IconComponent;
  label: string;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  badge?: number;
  alert?: boolean;
  style?: StyleProp<ViewStyle>;
  surface?: ToneName;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: (c as Record<string, string>)[surface] ?? surface,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Icon size={iconSize} color={c.text} />
      {badge > 0 && (
        <View pointerEvents="none" style={{
          position: "absolute", top: -3, right: -3, minWidth: 20, height: 20,
          borderRadius: 10, paddingHorizontal: 5, alignItems: "center", justifyContent: "center",
          backgroundColor: alert ? "#C52231" : c.action,
        }}>
          <T size={11} weight={700} lh={15} color={alert ? "#FFFFFF" : c.onAction} maxFontSizeMultiplier={1}>
            {badge >= 99 ? "99+" : String(badge)}
          </T>
        </View>
      )}
    </Pressable>
  );
}

export function NotificationBell({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <RoundButton
      icon={DBell} iconSize={21} surface="soft" badge={count} alert
      label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
      onPress={onPress}
    />
  );
}

/**
 * The 44pt navigation row 2pt under the safe area: an optional round back or
 * close control, then the centred wordmark or a title beside the control, and
 * an optional trailing element.
 */
export function TopBar({
  onBack,
  back = "back",
  brand = false,
  title,
  right,
  style,
}: {
  onBack?: () => void;
  back?: "back" | "close";
  brand?: boolean;
  title?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ height: 44, marginTop: 2, marginHorizontal: 20, flexDirection: "row", alignItems: "center" }, style]}>
      {brand && (
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, alignItems: "center" }}>
          <Brand width={118} />
        </View>
      )}
      {onBack !== undefined && <RoundButton icon={back === "close" ? DClose : DBack} label={back === "close" ? "Close" : "Back"} onPress={onBack} />}
      {title !== undefined && (
        <T size={16} weight={600} lh={21} numberOfLines={1} style={{ marginLeft: onBack !== undefined ? 15 : 0, flex: 1 }} accessibilityRole="header">
          {title}
        </T>
      )}
      <View style={{ flex: title === undefined ? 1 : 0 }} />
      {right}
    </View>
  );
}

export type ActionVariant = "primary" | "soft" | "outline" | "quiet" | "danger" | "destructive";

/**
 * The 57pt full-width action: primary fill (forest, or lime in dark), soft,
 * outline and quiet (text only). Icons and label share a centred row so
 * narrow buttons only reserve the space their icons actually need.
 */
export function Action({
  label,
  onPress,
  variant = "primary",
  icon: Icon,
  leadingIcon: Leading,
  singleLine = false,
  disabled = false,
  loading = false,
  weight = 600,
  height = 57,
  style,
  accessibilityHint,
}: {
  label: string;
  onPress?: () => void;
  variant?: ActionVariant;
  icon?: IconComponent;
  leadingIcon?: IconComponent;
  singleLine?: boolean;
  disabled?: boolean;
  loading?: boolean;
  weight?: Weight;
  height?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}) {
  const { c } = useTheme();
  const inactive = disabled || loading;
  const look: Record<ActionVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: c.action, fg: c.onAction },
    soft: { bg: c.soft, fg: c.accent },
    outline: { bg: c.card, fg: c.accent, border: c.rule },
    quiet: { bg: "transparent", fg: c.accent },
    danger: { bg: c.dangerSoft, fg: c.danger },
    // The filled red of 047, the same in both themes
    destructive: { bg: "#A93528", fg: "#FFFFFF" },
  };
  const { bg, fg, border } = disabled && variant === "primary" ? { bg: c.rule, fg: c.secondary, border: undefined } : look[variant];
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={[
        {
          minHeight: height,
          borderRadius: 17,
          backgroundColor: bg,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 16,
          paddingVertical: 6,
          flexDirection: "row",
          gap: 8,
          alignSelf: "stretch",
        },
        border !== undefined && { borderWidth: 1, borderColor: border },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {Leading !== undefined && <Leading size={21} color={fg} />}
          <T
            size={15} weight={weight} lh={21} color={fg} align="center"
            style={{ flexShrink: 1 }}
            numberOfLines={singleLine ? 1 : undefined}
            adjustsFontSizeToFit={singleLine}
          >
            {label}
          </T>
          {Icon !== undefined && <Icon size={21} color={fg} />}
        </>
      )}
    </PressableScale>
  );
}

/** A text link in the accent colour (Forgot password?, Change area). */
export function Link({
  label,
  onPress,
  size = 14,
  weight = 600,
  color = "accent",
  icon: Icon,
  align,
  style,
}: {
  label: string;
  onPress?: () => void;
  size?: number;
  weight?: Weight;
  color?: ToneName;
  icon?: IconComponent;
  align?: "left" | "center" | "right";
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const tone = (c as Record<string, string>)[color] ?? color;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          alignSelf: align === "center" ? "center" : align === "right" ? "flex-end" : align === "left" ? "flex-start" : undefined,
          opacity: pressed ? 0.6 : 1,
          minHeight: 24,
        },
        style,
      ]}
    >
      {Icon !== undefined && <Icon size={20} color={tone} />}
      <T size={size} weight={weight} lh={Math.round(size * 1.36)} color={tone}>
        {label}
      </T>
    </Pressable>
  );
}

type FieldProps = Omit<TextInputProps, "style"> & {
  /** Shown inside the box above the value; leave out for a single-line box. */
  label?: string;
  icon?: IconComponent;
  /** Show / hide toggle for passwords. */
  password?: boolean;
  error?: string | null;
  helper?: string;
  /** Fixed text before the value ("+234"). */
  prefix?: string;
  /** Trailing element inside the box. */
  trailing?: ReactNode;
  /** Value size: 15/500 in most fields, 17/500 in the contact card. */
  valueSize?: number;
  style?: StyleProp<ViewStyle>;
  /** Draw without the box (rows inside a grouped card). */
  bare?: boolean;
  /** Icon size (20, or 22 in 005) and the label's colour and line height. */
  iconSize?: number;
  labelColor?: ToneName;
  labelLh?: number;
  /** Value weight: 500 for filled values, 400 where the layer shows a placeholder at 400. */
  valueWeight?: Weight;
};

/**
 * The boxed field: 72pt, radius 17, card fill, rule border, an icon at 17pt
 * from the left and the label above the value inside the box.
 */
export const Field = forwardRef<TextInput, FieldProps>(function Field(
  {
    label,
    icon: Icon,
    password = false,
    error,
    helper,
    prefix,
    trailing,
    valueSize = 15,
    style,
    bare = false,
    iconSize = 20,
    labelColor = "secondary",
    labelLh = 17,
    valueWeight = 500,
    onFocus,
    onBlur,
    ...input
  },
  ref,
) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const borderColor = error ? c.danger : focused ? c.accent : c.rule;
  // A new error shakes the field once, with an error buzz
  const { style: shakeStyle, shake } = useShake();
  const hadError = useRef(Boolean(error));
  useEffect(() => {
    if (error && !hadError.current) shake();
    hadError.current = Boolean(error);
    // shake is stable in effect: it only writes a shared value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  return (
    <View style={[{ gap: 7 }, style]}>
      <Animated.View
        style={[
          shakeStyle,
          {
            minHeight: bare ? 0 : label ? 72 : 56,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: Icon !== undefined ? 17 : 18,
            paddingRight: 16,
            paddingVertical: bare ? 0 : 10,
          },
          !bare && { borderRadius: 17, backgroundColor: c.card, borderWidth: 1, borderColor },
        ]}
      >
        {Icon !== undefined && (
          <View style={{ width: iconSize, marginRight: iconSize > 20 ? 14 : 13, alignItems: "center" }}>
            <Icon size={iconSize} color={c.accent} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          {label ? (
            <T size={13} weight={600} lh={labelLh} color={labelColor}>
              {label}
            </T>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: label ? (labelLh > 17 ? 5 : 6) : 0 }}>
            {prefix !== undefined && (
              <T size={valueSize} weight={500} lh={Math.round(valueSize * 1.34)} style={{ marginRight: 6 }}>
                {prefix}
              </T>
            )}
            <TextInput
              ref={ref}
              {...input}
              secureTextEntry={password ? hidden : input.secureTextEntry}
              placeholderTextColor={c.placeholder}
              selectionColor={c.accent}
              accessibilityLabel={input.accessibilityLabel ?? label}
              onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                onBlur?.(e);
              }}
              style={[
                ts(valueSize, valueWeight, Math.round(valueSize * 1.34)),
                {
                  flex: 1,
                  minWidth: 0,
                  color: c.text,
                  padding: 0,
                  margin: 0,
                  minHeight: Math.round(valueSize * 1.34),
                },
                Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
              ]}
            />
          </View>
        </View>
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
            style={{ width: 36, height: 44, alignItems: "flex-end", justifyContent: "center" }}
          >
            <DEye size={20} color={hidden ? c.accent : c.secondary} />
          </Pressable>
        )}
        {trailing}
      </Animated.View>
      {error ? (
        <Animated.View
          entering={FadeIn.duration(duration.tap).reduceMotion(ReduceMotion.Never)}
          style={{ flexDirection: "row", gap: 6, alignItems: "center", paddingHorizontal: 9 }}
          accessibilityLiveRegion="polite"
        >
          <DInfo size={14} color={c.danger} />
          <T size={13} lh={17} color="danger" style={{ flexShrink: 1 }}>
            {error}
          </T>
        </Animated.View>
      ) : helper !== undefined ? (
        <T size={13} lh={17} color="secondary" style={{ paddingHorizontal: 9 }}>
          {helper}
        </T>
      ) : null}
    </View>
  );
});

/** A raised card: card fill, rule border, radius 18–20. */
export function Card({
  children,
  style,
  radius = 20,
  onPress,
  accessibilityLabel,
  tone = "card",
  border = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  tone?: ToneName;
  border?: boolean;
}) {
  const { c } = useTheme();
  const base: ViewStyle = {
    backgroundColor: (c as Record<string, string>)[tone] ?? tone,
    borderRadius: radius,
    ...(border ? { borderWidth: 1, borderColor: c.rule } : null),
  };
  if (onPress === undefined) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, { opacity: pressed ? 0.8 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}

/** A round icon well (44pt, selection fill) used at the start of rows and cards. */
export function IconWell({ icon: Icon, size = 44, tone = "selection", iconColor = "accent", iconSize = 22 }: { icon: IconComponent; size?: number; tone?: ToneName; iconColor?: ToneName; iconSize?: number }) {
  const { c } = useTheme();
  const map = c as Record<string, string>;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: map[tone] ?? tone, alignItems: "center", justifyContent: "center" }}>
      <Icon size={iconSize} color={map[iconColor] ?? iconColor} />
    </View>
  );
}

/** A 1pt rule in the theme's rule colour. */
export function Rule({ style, inset = 0 }: { style?: StyleProp<ViewStyle>; inset?: number }) {
  const { c } = useTheme();
  return <View style={[{ height: 1, backgroundColor: c.rule, marginLeft: inset }, style]} />;
}

/** Spinner in the accent colour. */
export function Spinner({ style }: { style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <ActivityIndicator color={c.accent} style={style} />;
}

/** Colours outside React (navigation options): the palette for a scheme. */
export const paletteFor = (dark: boolean) => palettes[dark ? "dark" : "light"];

/**
 * The top of a tab (015–018, 068–071): the wordmark at the top left 16pt
 * under the safe area, an optional element on the right, then the large title.
 */
export function TabHeader({
  title,
  right,
  brandWidth = 116,
  titleGap = 31,
  style,
}: {
  title?: string;
  right?: ReactNode;
  brandWidth?: number;
  /** Space between the wordmark row and the title (31pt on 015 and 017). */
  titleGap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ marginHorizontal: 20, marginTop: 16 }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 21 }}>
        <View style={{ flex: 1 }}>
          <Brand width={brandWidth} />
        </View>
        {right}
      </View>
      {title !== undefined && (
        <Title size={32} style={{ marginTop: titleGap }}>
          {title}
        </Title>
      )}
    </View>
  );
}

/** The search pill (014, 015, 023): soft fill, 54pt, round ends. */
export function SearchPill({ label, onPress, style }: { label: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="search"
      accessibilityLabel={label}
      disabled={onPress === undefined}
      onPress={onPress}
      style={({ pressed }) => [
        { height: 54, borderRadius: 27, backgroundColor: c.soft, flexDirection: "row", alignItems: "center", gap: 13, paddingLeft: 17, paddingRight: 19, opacity: pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <DSearch size={20} color={c.secondary} />
      <T size={15} weight={500} lh={20} color="secondary" numberOfLines={1} style={{ flex: 1 }}>
        {label}
      </T>
      <DFilter size={20} color={c.secondary} />
    </Pressable>
  );
}

/**
 * A settings row (018, 043–047, 071…): a 42pt soft icon well, the title and
 * a quiet subtitle, a chevron, and a rule under the text.
 */
export function NavRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  right,
  tone = "text",
  last = false,
  well = "soft",
  iconColor,
  compact = false,
}: {
  icon?: IconComponent;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  /** Replaces the chevron. */
  right?: ReactNode;
  tone?: ToneName;
  /** No rule under the last row. */
  last?: boolean;
  well?: ToneName;
  /** Icon colour (accent by default). */
  iconColor?: ToneName;
  /** 70pt rows with a subtitle and 60pt without (farmer lists, 071) instead of 74pt. */
  compact?: boolean;
}) {
  const { c } = useTheme();
  const map = c as Record<string, string>;
  const row = { minHeight: compact ? (subtitle !== undefined ? 70 : 60) : 74, flexDirection: "row", alignItems: "center", gap: 13 } as const;
  const content = (
    <>
      {Icon !== undefined && (
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: map[well] ?? well, alignItems: "center", justifyContent: "center" }}>
          <Icon size={20} color={tone === "danger" ? c.danger : iconColor ? map[iconColor] : c.accent} />
        </View>
      )}
      <View style={{ flex: 1, paddingVertical: 12 }}>
        <T size={16} weight={600} lh={21} color={tone}>
          {title}
        </T>
        {subtitle !== undefined && (
          <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
            {subtitle}
          </T>
        )}
      </View>
      {right ?? (onPress !== undefined ? <DRight size={18} color={c.secondary} /> : null)}
      {!last && <View style={{ position: "absolute", left: Icon !== undefined ? 55 : 0, right: 0, bottom: 0, height: 1, backgroundColor: c.rule }} />}
    </>
  );
  // Without an action it's a plain row, so a switch inside stays enabled for assistive tech
  if (onPress === undefined) return <View style={row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [row, { opacity: pressed ? 0.7 : 1 }]}
    >
      {content}
    </Pressable>
  );
}

/** A compact help row (018 Help and support): a bare 23pt icon, title, small subtitle, chevron. */
export function LinkRow({ icon: Icon, title, subtitle, onPress }: { icon: IconComponent; title: string; subtitle?: string; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [{ minHeight: 49, flexDirection: "row", alignItems: "center", gap: 13, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={{ width: 23, marginLeft: 1 }}>
        <Icon size={23} color={c.text} />
      </View>
      <View style={{ flex: 1 }}>
        <T size={15} weight={600} lh={20}>
          {title}
        </T>
        {subtitle !== undefined && (
          <T size={12} lh={16} color="secondary" style={{ marginTop: 1 }}>
            {subtitle}
          </T>
        )}
      </View>
      <View style={{ marginRight: 5 }}>
        <DRight size={16} color={c.text} />
      </View>
      <View style={{ position: "absolute", left: 37, right: 3, bottom: 0, height: 1, backgroundColor: c.rule }} />
    </Pressable>
  );
}

/** A section heading (20/700) with an optional link on the right. */
export function SectionHead({ title, link, onLink, style }: { title: string; link?: string; onLink?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", minHeight: 26 }, style]}>
      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={{ flex: 1 }}>
        {title}
      </T>
      {link !== undefined && onLink !== undefined && (
        <Pressable accessibilityRole="link" accessibilityLabel={link} hitSlop={12} onPress={onLink}>
          <T size={14} weight={600} lh={19} color="accent">
            {link}
          </T>
        </Pressable>
      )}
    </View>
  );
}

/**
 * Underlined tabs (017, 021, 068): labels share the width over a 1pt rule;
 * the current one is bold in the accent colour with a 3pt bar under it.
 */
export function UnderlineTabs<K extends string>({
  tabs,
  value,
  onChange,
  style,
  scroll = false,
}: {
  tabs: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  style?: StyleProp<ViewStyle>;
  /** Scroll sideways instead of sharing the width (many categories). */
  scroll?: boolean;
}) {
  const { c } = useTheme();
  const items = tabs.map((t) => {
    const on = t.key === value;
    return (
      <Pressable
        key={t.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={t.label}
        onPress={() => onChange(t.key)}
        style={[{ height: 42, alignItems: "center", paddingTop: 7 }, scroll ? { paddingHorizontal: 14 } : { flex: 1 }]}
      >
        <T size={14} weight={on ? 700 : 500} lh={19} color={on ? "accent" : "secondary"} numberOfLines={1}>
          {t.label}
        </T>
        {on && <View style={{ position: "absolute", left: 6, right: 6, bottom: 1, height: 3, borderRadius: 2, backgroundColor: c.accent }} />}
      </Pressable>
    );
  });
  return (
    <View accessibilityRole="tablist" style={style}>
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 1, height: 1, backgroundColor: c.rule }} />
      {scroll ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {items}
        </ScrollView>
      ) : (
        <View style={{ flexDirection: "row" }}>{items}</View>
      )}
    </View>
  );
}

/**
 * A rounded note with a leading icon (15pt radius, 14/19 text): "soft" for
 * information (034, 039), "warning" for cautions in the gold tone (033).
 */
export function Guidance({ icon: Icon, tone = "soft", children, style }: { icon: IconComponent; tone?: "soft" | "warning" | "selection"; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const fg = tone === "warning" ? c.gold : c.text;
  return (
    <View style={[{ flexDirection: "row", paddingVertical: 12, paddingLeft: 14, paddingRight: 28, borderRadius: 15, backgroundColor: c[tone] }, style]}>
      <View style={{ paddingTop: 1 }}>
        <Icon size={19} color={tone === "warning" ? c.gold : c.secondary} />
      </View>
      <T size={14} lh={21} color={fg} style={{ flex: 1, marginLeft: 12 }}>
        {children}
      </T>
    </View>
  );
}

/** A 40pt pill choice: outlined on the canvas, action fill when chosen (034, 038). */
export function ChoiceChip({ label, on, onPress, role = "radio" }: { label: string; on: boolean; onPress: () => void; role?: "radio" | "checkbox" }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 20,
        justifyContent: "center",
        backgroundColor: on ? c.action : c.canvas,
        borderWidth: 1,
        borderColor: on ? c.action : c.rule,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <T size={13} weight={600} lh={17} color={on ? c.onAction : c.text}>
        {label}
      </T>
    </Pressable>
  );
}

/** A boxed multiline field with its label inside (120pt, radius 17). */
export function NoteField({
  label,
  error,
  style,
  minHeight = 120,
  hideLabel = false,
  ...input
}: TextInputProps & { label: string; error?: string | null; style?: StyleProp<ViewStyle>; minHeight?: number; hideLabel?: boolean }) {
  const { c } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={style}>
      <View style={{ minHeight, borderRadius: 17, borderWidth: 1, borderColor: error ? c.danger : focus ? c.accent : c.rule, backgroundColor: c.card, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 }}>
        {hideLabel ? null : (
          <T size={13} weight={600} lh={17} color="secondary">
            {label}
          </T>
        )}
        <TextInput
          multiline
          accessibilityLabel={label}
          placeholderTextColor={c.secondary}
          {...input}
          onFocus={(e) => {
            setFocus(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            input.onBlur?.(e);
          }}
          style={[
            ts(15, 500, 20),
            { color: c.text, marginTop: hideLabel ? 3 : 5, flexGrow: 1, minHeight: minHeight - (hideLabel ? 28 : 50), padding: 0, textAlignVertical: "top" },
            Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
          ]}
        />
      </View>
      {error ? (
        <T size={13} lh={18} color="danger" style={{ marginTop: 6, marginLeft: 4 }}>
          {error}
        </T>
      ) : null}
    </View>
  );
}

/** The page title block under the top bar: 32pt title 27pt down, then a line of detail. */
export function PageHead({ title, detail, style }: { title: string; detail?: string | null; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginTop: 27, marginHorizontal: 20 }, style]}>
      <T size={32} weight={700} lh={35} ls={-3} accessibilityRole="header">
        {title}
      </T>
      {detail ? (
        <T size={15} lh={22} color="secondary" style={{ marginTop: 10 }}>
          {detail}
        </T>
      ) : null}
    </View>
  );
}

/** The 46×26 switch: accent track when on, rule when off, white knob. */
export function Switch({ value, onChange, label, disabled = false }: { value: boolean; onChange: (next: boolean) => void; label: string; disabled?: boolean }) {
  const { c } = useTheme();
  // The knob slides across (150 ms); the track colour follows the value
  const x = useSharedValue(value ? 20 : 0);
  useEffect(() => {
    x.value = withTiming(value ? 20 : 0, { duration: duration.tap, easing: ease.out, reduceMotion: ReduceMotion.System });
  }, [value, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        tapFeedback();
        onChange(!value);
      }}
      style={{ width: 46, height: 26, borderRadius: 14, backgroundColor: value ? c.accent : c.rule, opacity: disabled ? 0.5 : 1, justifyContent: "center" }}
    >
      <Animated.View style={[{ position: "absolute", left: 2, width: 22, height: 22, borderRadius: 11, backgroundColor: "#FFFFFF" }, knob]} />
    </Pressable>
  );
}
