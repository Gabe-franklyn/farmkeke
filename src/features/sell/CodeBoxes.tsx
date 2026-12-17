// Digit boxes for the texted code (6) and the PIN (4), over one hidden input
// so the phone's keypad, paste and SMS autofill all work. A wrong code
// shakes the boxes once, with an error buzz.
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { T } from "@/components/design/primitives";
import { useShake } from "@/components/motion/feedback";
import { useTheme } from "@/theme/theme";

type Props = {
  length: number;
  value: string;
  onChange: (value: string) => void;
  /** Called once every box is filled */
  onFilled?: (value: string) => void;
  /** Dots instead of digits (PIN) */
  secure?: boolean;
  error?: boolean;
  autoFocus?: boolean;
  label: string;
};

export type CodeBoxesHandle = { focus: () => void };

export const CodeBoxes = forwardRef<CodeBoxesHandle, Props>(function CodeBoxes({ length, value, onChange, onFilled, secure, error, autoFocus, label }, ref) {
  const { c } = useTheme();
  const input = useRef<TextInput>(null);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));
  const { style: shakeStyle, shake } = useShake();
  const hadError = useRef(Boolean(error));
  useEffect(() => {
    if (error && !hadError.current) shake();
    hadError.current = Boolean(error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  return (
    <Animated.View style={shakeStyle}>
    <Pressable onPress={() => input.current?.focus()} style={styles.row} accessibilityLabel={label} accessibilityHint="Opens the keypad">
      {Array.from({ length }, (_, i) => {
        const filled = value[i] !== undefined;
        const active = i === Math.min(value.length, length - 1) && value.length < length;
        return (
          <View
            key={i}
            style={[styles.box, { maxWidth: length > 4 ? 57 : 72, backgroundColor: filled ? c.card : c.soft, borderColor: error ? c.danger : active ? c.accent : c.rule }]}
          >
            {filled ? (
              secure ? (
                <View style={[styles.dot, { backgroundColor: c.accent }]} />
              ) : (
                <T size={25} weight={600} lh={33} ls={-3}>
                  {value[i]}
                </T>
              )
            ) : null}
          </View>
        );
      })}
      <TextInput
        ref={input}
        value={value}
        autoFocus={autoFocus}
        onChangeText={(t) => {
          const v = t.replace(/\D/g, "").slice(0, length);
          onChange(v);
          if (v.length === length) onFilled?.(v);
        }}
        keyboardType="number-pad"
        maxLength={length}
        autoComplete={secure ? "off" : "sms-otp"}
        textContentType={secure ? "none" : "oneTimeCode"}
        secureTextEntry={secure}
        caretHidden
        style={styles.hidden}
        accessibilityLabel={label}
      />
    </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  // 57×68 boxes, radius 16, spread across the 390pt column (059)
  row: { flexDirection: "row", justifyContent: "space-between", gap: 9 },
  box: { flex: 1, height: 68, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  dot: { width: 12, height: 12, borderRadius: 6 },
  hidden: { position: "absolute", opacity: 0, width: 1, height: 1 },
});
