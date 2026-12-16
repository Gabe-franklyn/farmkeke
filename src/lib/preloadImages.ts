// The bundled photos on the welcome slides, Get started and the farmer sign-up
// introduction, with a blurhash for each, and a warm-up that decodes them at
// launch so those screens show their photos straight away (APK corrections
// #7, 22 Nov 2026).
//
// The files in assets/photos are sized to how they're drawn (about screen
// width x 3 at most; the thumbnail-only farmer-field.jpg is 160 px) and the
// blurhashes were computed from them at build time with sharp. Re-run the
// hashing if a photo is replaced. Credits: src/content/photoCredits.ts.
import { Asset } from "expo-asset";
import { Image, type ImageProps, type ImageRef } from "expo-image";
import { Platform } from "react-native";
import { useSyncExternalStore } from "react";
import { artworkAssets } from "@/theme/artwork.generated";

export const PHOTOS = {
  /** Welcome slide 1, full-bleed */
  farmerGreens: require("../../assets/photos/farmer-greens.jpg"),
  /** Welcome farm thumbnails (36 and 46 pt) */
  farmerField: require("../../assets/photos/farmer-field.jpg"),
  /** Welcome slide 2 collage */
  tomatoes: require("../../assets/photos/tomatoes-basket.jpg"),
  fruits: require("../../assets/photos/fruits.jpg"),
  peppers: require("../../assets/photos/peppers-market.jpg"),
  carrots: require("../../assets/photos/carrots-peppers.jpg"),
  /** Get started, top photo */
  marketStall: require("../../assets/photos/market-stall.jpg"),
  /** Farmer sign-up introduction, full-bleed */
  farmerFieldHd: require("../../assets/photos/farmer-field-hd.jpg"),
} as const;

export type PhotoName = keyof typeof PHOTOS;

// Decoded images by bundled asset, filled at launch (iOS and Android). Handing
// a screen the decoded image (rather than the file) means it draws in the
// screen's first frame instead of decoding again. On web the browser's image
// cache does the same job (warmOnWeb).
const decoded = new Map<number, ImageRef>();

const listeners = new Set<() => void>();
let version = 0;

const warmed = new Set<number>();

/**
 * Web: the browser's own image cache, by the same URL the screen's <img> uses,
 * so a screen that opens mid-download joins that download instead of starting
 * a second one, and a finished one draws from memory.
 */
// Two at a time, in the order asked (most used first), so a screen that opens
// mid-warm-up waits behind at most two other downloads.
const queue: (() => void)[] = [];
let running = 0;
function pump() {
  while (running < 2 && queue.length > 0) {
    running++;
    queue.shift()!();
  }
}

function warmOnWeb(asset: number): Promise<void> {
  if (warmed.has(asset)) return Promise.resolve();
  warmed.add(asset);
  return new Promise<void>((resolve) => {
    queue.push(() => {
      const done = () => {
        running--;
        resolve();
        pump();
      };
      try {
        const img = new window.Image();
        img.onload = done;
        img.onerror = done;
        img.src = Asset.fromModule(asset).uri;
      } catch {
        done();
      }
    });
    pump();
  });
}

function decode(asset: number): Promise<void> {
  if (Platform.OS === "web") return warmOnWeb(asset);
  if (decoded.has(asset)) return Promise.resolve();
  return Image.loadAsync(asset).then(
    (ref) => {
      decoded.set(asset, ref);
      version++;
      listeners.forEach((listener) => listener());
    },
    () => undefined,
  );
}

/** The decoded image for a bundled asset when it is ready, otherwise the asset itself. */
export function preloaded(asset: number): number | ImageRef {
  return decoded.get(asset) ?? asset;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Re-renders the caller when another image finishes decoding, so a screen
 * drawn before its art was ready switches to the decoded copy (no second
 * download or decode) as soon as it is.
 */
export function usePreloadedVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => version);
}

// Blurhashes of the files above (4x3 components, or 3x4 for portrait photos)
const BLURHASH: Record<PhotoName, string> = {
  farmerGreens: "TUIrA?icw~?1e-ozyEt5x[k?ocs;",
  farmerField: "LOHV3NM_?at5*0M{RkRj_3sCxbkB",
  tomatoes: "LOGkXv%iL4xJyFcGN#oi9wIXaMM}",
  fruits: "LQKT089}0%ouM|r=J8OEM~t2%1Ia",
  peppers: "TVEo3~~n%$NbR%n$9uMyivxGawR-",
  carrots: "LRGRX.J90%,?Gp$z,?E5t2t6WERl",
  marketStall: "L9Dbl+-S0NE*y6xtRpa#ADK4-Bov",
  farmerFieldHd: "TLG[+baw-:yZM{M{_Nw|xax]NHbc",
};

/**
 * The props that make a bundled photo appear at once: the photo itself, its
 * blurhash behind it for the moment it decodes, a short fade, and high
 * priority. Spread onto an expo-image <Image>, then add style and contentFit.
 */
export function photoProps(name: PhotoName) {
  return {
    source: preloaded(PHOTOS[name]),
    placeholder: { blurhash: BLURHASH[name] },
    placeholderContentFit: "cover",
    transition: 120,
    priority: "high",
    cachePolicy: "memory-disk",
  } satisfies Partial<ImageProps>;
}

let started: Promise<void> | null = null;

/**
 * Decodes every photo above once, so the welcome and sign-up screens find them
 * ready. Call at launch (it never throws and only runs once); awaiting it is
 * optional.
 */
export function preloadImages(): Promise<void> {
  started ??= Promise.all(Object.values(PHOTOS).map(decode)).then(() => undefined);
  return started;
}

// ---- Redesign artwork ----

/** The redesign's header photos (home banner, seller cards, farm setup). */
export const REDESIGN_PHOTOS = {
  harvest: require("../../assets/redesign/photos/Harvest.webp"),
  seller: require("../../assets/redesign/photos/Seller.webp"),
  homestead: require("../../assets/redesign/photos/Homestead.webp"),
} as const;

type Scheme = "light" | "dark";

/** Every artwork file a scheme draws: its own curves and day/night art, plus the shared illustrations. */
function artworkFor(scheme: Scheme): number[] {
  const other = scheme === "light" ? /Dark-|-Night\./ : /Light-|-Day\./;
  // Most used first: the header curves and fields, then the single illustrations
  const rank = (name: string) => (name.startsWith("Curves/") ? 0 : name.includes("Fields-") ? 1 : name.includes("Basket-") ? 2 : 3);
  return Object.entries(artworkAssets)
    .filter(([name]) => !other.test(name))
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([, asset]) => asset);
}

const artworkStarted: Partial<Record<Scheme, Promise<void>>> = {};

/**
 * Decodes the illustrations, curve layers and header photos for a scheme into
 * the image cache, so illustrated screens draw their art in the same frame as
 * the rest of the screen. Runs once per scheme and never throws.
 */
export function preloadArtwork(scheme: Scheme): Promise<void> {
  artworkStarted[scheme] ??= Promise.all([...artworkFor(scheme), ...Object.values(REDESIGN_PHOTOS)].map(decode)).then(() => undefined);
  return artworkStarted[scheme];
}

/** Resolves when `work` is done or after `ms`, whichever comes first. */
export function within(work: Promise<void>, ms: number): Promise<void> {
  return Promise.race([work, new Promise<void>((resolve) => setTimeout(resolve, ms))]);
}
