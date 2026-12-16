// F-22 Add listing: details (and F-27 edit; 079).
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { ChoiceChip, Field, NoteField, T } from "@/components/design/primitives";
import { SelectField } from "@/components/ui";
import { ListingStep } from "@/features/listings/ListingStep";
import { useListing } from "@/features/listings/useListing";
import { errorCode, errorMessage } from "@/lib/errors";
import { useScheme } from "@/theme/theme";

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return ymd(d);
};

export default function ListingDetails() {
  useScheme();
  const { listingId, listing, editing } = useListing();
  const categories = useQuery(api.catalog.listCategories);
  const save = useMutation(api.listings.saveDetails);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [description, setDescription] = useState("");
  const [harvestedOn, setHarvestedOn] = useState<string | undefined>();
  const [picking, setPicking] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadedId = listing?._id;
  useEffect(() => {
    if (!listing) return;
    setName(listing.name);
    setCategoryId(listing.categoryId);
    setDescription(listing.description ?? "");
    setHarvestedOn(listing.harvestedOn);
  }, [loadedId]); // load once

  const today = daysAgo(0);
  const yesterday = daysAgo(1);
  const isOther = harvestedOn !== undefined && harvestedOn !== today && harvestedOn !== yesterday;

  const onSave = async (mode: "continue" | "draft") => {
    const problems: Record<string, string> = {};
    if (!name.trim()) problems.name = "Give the produce a name buyers will search for.";
    if (!categoryId) problems.category = "Choose a category.";
    setErrors(problems);
    setBanner(null);
    // A draft needs at least a category to save details; otherwise skip quietly.
    if (mode === "continue" && Object.keys(problems).length > 0) return false;
    if (!name.trim() || !categoryId) return mode === "draft";
    setBusy(true);
    try {
      await save({ listingId, name, categoryId: categoryId as Id<"categories">, description, harvestedOn });
      return true;
    } catch (e) {
      if (errorCode(e) === "INVALID_DATE") setErrors({ harvest: "Choose a date in the last 90 days." });
      else setBanner(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <ListingStep
      stepKey="details"
      listingId={listingId}
      editing={editing}
      intro="Use the name shoppers know and explain how it's sold."
      loading={listing === undefined || categories === undefined}
      banner={banner}
      staffNote={listing?.status === "needs_changes" ? listing.reviewNote : null}
      busy={busy}
      onSave={onSave}
    >
      <Field
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Fresh tomatoes"
        maxLength={60}
        error={errors.name}
        onFocus={() => setErrors((e) => ({ ...e, name: "" }))}
      />
      <SelectField
        label="Category"
        placeholder="Choose a category"
        options={(categories ?? []).map((c) => ({ value: c._id, label: c.name }))}
        value={categoryId}
        onChange={setCategoryId}
        error={errors.category}
      />
      <View>
        <NoteField
          label="Description (optional)"
          value={description}
          onChangeText={setDescription}
          maxLength={600}
          placeholder="Growing method, size, ripeness or packaging…"
        />
        <T size={13} lh={17} color="secondary" style={{ marginTop: 8, marginLeft: 9 }}>
          {`${description.length} / 600`}
        </T>
      </View>
      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 12 }}>
        When was it harvested?
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }} accessibilityRole="radiogroup">
        <ChoiceChip label="Today" on={harvestedOn === today} onPress={() => setHarvestedOn(today)} />
        <ChoiceChip label="Yesterday" on={harvestedOn === yesterday} onPress={() => setHarvestedOn(yesterday)} />
        <ChoiceChip
          label={isOther ? new Date(`${harvestedOn}T12:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "short" }) : "Pick date"}
          on={isOther}
          onPress={() => setPicking(true)}
        />
        <ChoiceChip label="Not fresh produce" on={harvestedOn === undefined} onPress={() => setHarvestedOn(undefined)} />
      </View>
      <T size={14} lh={21} color={errors.harvest ? "danger" : "secondary"}>
        {errors.harvest || "Buyers see the harvest date. Skip this for dried goods such as garri."}
      </T>
      {picking && (
        <DateTimePicker
          value={harvestedOn ? new Date(`${harvestedOn}T12:00:00`) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          maximumDate={new Date()}
          minimumDate={new Date(Date.now() - 90 * 86_400_000)}
          onChange={(event, date) => {
            if (Platform.OS !== "ios") setPicking(false);
            if (event.type === "set" && date) setHarvestedOn(ymd(date));
          }}
        />
      )}
    </ListingStep>
  );
}
