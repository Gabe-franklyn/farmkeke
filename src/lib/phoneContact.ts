import { startActivityAsync } from "expo-intent-launcher";
import { Alert, Linking, Platform } from "react-native";
import { displayPhone, validPhone } from "./phone";

/** Keep the visible number and the dial target tied to the same contact. */
export function phoneContact(raw: string | null | undefined) {
  if (!raw || !/^\s*\+?[\d\s().-]+$/.test(raw)) return null;
  const local = validPhone(raw);
  if (!local) return null;

  const display = displayPhone(local);
  const uri = `tel:+234${local}`;
  const call = async () => {
    try {
      if (Platform.OS === "android") {
        // ACTION_VIEW can open an empty phone app on some Android dialers.
        // ACTION_DIAL prefills the number and leaves confirmation to the user.
        await startActivityAsync("android.intent.action.DIAL", { data: uri });
      } else {
        await Linking.openURL(uri);
      }
    } catch {
      Alert.alert("Unable to open the phone app", `You can dial ${display} manually.`);
    }
  };
  return { display, call };
}
