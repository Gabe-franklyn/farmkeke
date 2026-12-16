// M-90 Help and FAQ (049): the illustrated header, a search pill, topic
// chips, then the questions. The open question shows as a heading with its
// answer in a soft note; the rest are rows with a plus. Contact support at
// the end.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, TextInput, View } from "react-native";
import { HeaderPage } from "@/components/design/Page";
import { ChoiceChip, Guidance, Link, T, ts } from "@/components/design/primitives";
import { DClose, DFilter, DHelp, DInfo, DMinus, DPlus, DSearch } from "@/components/icons/design";
import { FAQ, type HelpTopic } from "@/content/help";
import { useTheme } from "@/theme/theme";

type Chip = { key: string; label: string; match: (q: (typeof FAQ)[number]) => boolean };
const PROTECTION = /protect|hold|held|report/i;
const CHIPS: Chip[] = [
  { key: "ordering", label: "Ordering", match: (q) => q.topic === "ordering" },
  { key: "delivery", label: "Delivery & pickup", match: (q) => q.topic === "delivery" },
  { key: "payment", label: "Payment", match: (q) => q.topic === "payment" && !PROTECTION.test(q.question) },
  { key: "protection", label: "Buyer protection", match: (q) => q.topic === "payment" && PROTECTION.test(q.question) },
  { key: "problem", label: "Order problems", match: (q) => q.topic === ("problem" satisfies HelpTopic) },
];

export default function Help() {
  const { c } = useTheme();
  const [search, setSearch] = useState("");
  const [chip, setChip] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(FAQ[0].question);

  const questions = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filter = CHIPS.find((x) => x.key === chip);
    return FAQ.filter((q) => (!filter || filter.match(q)) && (term === "" || q.question.toLowerCase().includes(term) || q.answer.toLowerCase().includes(term)));
  }, [search, chip]);

  return (
    <HeaderPage art="049" navTitle="Shopper support" title={"Help and\nFAQ"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/account"))}>
      <View style={{ marginTop: 20, marginHorizontal: 20, height: 54, borderRadius: 27, backgroundColor: c.soft, flexDirection: "row", alignItems: "center", paddingLeft: 17, paddingRight: 19 }}>
        <DSearch size={20} color={c.secondary} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search help"
          placeholderTextColor={c.secondary}
          selectionColor={c.accent}
          accessibilityLabel="Search help"
          returnKeyType="search"
          style={[ts(15, 500, 20), { flex: 1, minWidth: 0, marginLeft: 13, color: c.text, paddingVertical: 0 }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
        />
        {search ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setSearch("")}>
            <DClose size={20} color={c.secondary} />
          </Pressable>
        ) : (
          <DFilter size={20} color={c.secondary} />
        )}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14, marginHorizontal: 20 }}>
        {CHIPS.map((x) => (
          <ChoiceChip key={x.key} role="checkbox" label={x.label} on={chip === x.key} onPress={() => setChip(chip === x.key ? null : x.key)} />
        ))}
      </View>

      {questions.length === 0 ? (
        <Guidance icon={DHelp} style={{ marginTop: 26, marginHorizontal: 20 }}>
          No answers found. Try other words, or contact our team.
        </Guidance>
      ) : (
        <View style={{ marginTop: 20, marginHorizontal: 20 }}>
          {questions.map((q) => {
            const expanded = open === q.question;
            return expanded ? (
              <View key={q.question} style={{ marginTop: 7, marginBottom: 16 }}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setOpen(null)} style={{ flexDirection: "row", alignItems: "center" }}>
                  <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
                    {q.question}
                  </T>
                  <View style={{ marginRight: 10 }}>
                    <DMinus size={20} color={c.text} />
                  </View>
                </Pressable>
                <Guidance icon={DInfo} style={{ marginTop: 16 }}>
                  {q.answer}
                </Guidance>
              </View>
            ) : (
              <Pressable
                key={q.question}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(q.question)}
                style={({ pressed }) => ({ minHeight: 64, flexDirection: "row", alignItems: "center", marginLeft: 6, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.rule, opacity: pressed ? 0.7 : 1 })}
              >
                <T size={16} weight={600} lh={21} style={{ flex: 1 }}>
                  {q.question}
                </T>
                <View style={{ marginLeft: 12, marginRight: 10 }}>
                  <DPlus size={20} color={c.text} />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <Link label="Contact support" onPress={() => router.push("/support")} style={{ alignSelf: "center", marginTop: 20 }} />
    </HeaderPage>
  );
}
