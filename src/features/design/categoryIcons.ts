// The redesign's category icons and short labels (014 row, 015 tiles),
// keyed by the category's illustration slug. Unknown categories use the leaf.
import type { IconComponent } from "@/components/icons";
import { DApple, DEgg, DFish, DGrain, DLeaf, DNuts, DPepper } from "@/components/icons/design";

const ICONS: Record<string, IconComponent> = {
  vegetables: DLeaf,
  fruits: DApple,
  "grains-tubers": DGrain,
  "poultry-eggs": DEgg,
  "meat-fish": DFish,
  "herbs-spices": DPepper,
  "legumes-nuts": DNuts,
  dairy: DEgg,
};

// Home's round buttons are 67pt apart, so the longer names are shortened there
const SHORT: Record<string, string> = {
  "grains-tubers": "Grains",
  "poultry-eggs": "Eggs",
  "meat-fish": "Fish",
  "herbs-spices": "Herbs",
  "legumes-nuts": "Legumes",
};

export function categoryIcon(illustration: string): IconComponent {
  return ICONS[illustration] ?? DLeaf;
}

export function shortCategoryName(illustration: string, name: string): string {
  return SHORT[illustration] ?? name;
}
