import { Stack } from "expo-router";
import { stackScreenOptions } from "@/theme/navigation";
import { colors } from "@/theme/tokens";
import { useScheme } from "@/theme/theme";

export default function AuthLayout() {
  useScheme();
  return <Stack screenOptions={{ ...stackScreenOptions, contentStyle: { backgroundColor: colors.canvas } }} />;
}
