// Small vibrations on iPhone and Android (Dec 2026 motion system): a light tap
// when something is added or switched, a success buzz when an order goes
// through, an error buzz on a wrong PIN or a form error. Nothing on web.
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const on = Platform.OS === "ios" || Platform.OS === "android";

/** Added to cart, a switch flipped, a tab of choices changed. */
export function tapFeedback() {
  if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}

/** An order placed, a payment confirmed, an order accepted. */
export function successFeedback() {
  if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
}

/** A wrong PIN or code, or a field with an error. */
export function errorFeedback() {
  if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
}

/** A key on Farmkeke's own keypad (PIN). */
export function keyFeedback() {
  if (on) void Haptics.selectionAsync().catch(() => undefined);
}
