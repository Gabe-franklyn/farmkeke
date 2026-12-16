// Illustrated regions of the redesign (Integration/Artwork.json): a
// transparent curve layer drawn first, then the transparent illustration,
// clipped to the region and scaled with one ratio. Decoration only: hidden
// from screen readers and touches pass through.
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useState, type ReactNode } from "react";
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import { preloaded, usePreloadedVersion } from "@/lib/preloadImages";
import { artwork, artworkAssets, type ArtworkId, type ArtworkScrim, type ArtworkTheme } from "@/theme/artwork.generated";
import { useScheme } from "@/theme/theme";
import { useScreenWidth } from "@/theme/useScreenSize";

/** The reference frame width the artwork regions are measured on. */
const FRAME = 430;

/** The slot width for a region: it keeps the region's side margins at any screen width. */
export function useArtworkWidth(id: ArtworkId): number {
  const screen = useScreenWidth();
  return screen - (FRAME - artwork[id].region.w);
}

function Layers({ spec, k }: { spec: ArtworkTheme; k: number }) {
  usePreloadedVersion();
  return (
    <>
      {spec.layers.map((layer) => (
        <Image
          key={layer.asset}
          source={preloaded(artworkAssets[layer.asset])}
          contentFit="fill"
          transition={0}
          style={{
            position: "absolute",
            left: layer.x * k,
            top: layer.y * k,
            width: layer.w * k,
            height: layer.h * k,
            opacity: layer.opacity,
          }}
        />
      ))}
    </>
  );
}

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function Scrim({ scrim }: { scrim: ArtworkScrim }) {
  const stops = scrim.stops;
  return (
    <LinearGradient
      pointerEvents="none"
      colors={stops.map(([, color, alpha]) => hexToRgba(color, alpha)) as [string, string, ...string[]]}
      locations={stops.map(([offset]) => offset) as [number, number, ...number[]]}
      start={{ x: scrim.dir.x1 ?? 0, y: scrim.dir.y1 ?? 0 }}
      end={{ x: scrim.dir.x2 ?? 1, y: scrim.dir.y2 ?? 0 }}
      style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}
    />
  );
}

type Props = {
  id: ArtworkId;
  /** Slot width in points; defaults to the screen width less the region's margins. */
  width?: number;
  style?: StyleProp<ViewStyle>;
  /** Live content drawn above the artwork (titles in a header). */
  children?: ReactNode;
};

/**
 * A main illustration, header landscape or basket header at the size of its
 * region. Content passed as children is laid over the art.
 */
export function Artwork({ id, width, style, children }: Props) {
  const scheme = useScheme();
  const slot = useArtworkWidth(id);
  const entry = artwork[id];
  const w = width ?? slot;
  const k = w / entry.region.w;
  const spec = entry[scheme];
  return (
    <View style={[{ width: w, height: entry.region.h * k }, style]}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: "absolute", left: 0, top: 0, width: w, height: entry.region.h * k, overflow: "hidden" }}
      >
        <Layers spec={spec} k={k} />
      </View>
      {children}
    </View>
  );
}

/**
 * An illustrated status card: the fixed dark surface, the curves and
 * illustration anchored at the card's top-left, the supplied gradient over
 * them and the live content on top. The card grows with its content; the art
 * keeps its measured size.
 */
export function ArtworkCard({
  id,
  style,
  children,
  minHeight,
}: {
  id: ArtworkId;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** Defaults to the region's height. */
  minHeight?: number;
}) {
  const scheme = useScheme();
  const entry = artwork[id];
  const spec = entry[scheme];
  const fallback = useArtworkWidth(id);
  const [width, setWidth] = useState(fallback);
  const k = width / entry.region.w;
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  return (
    <View
      onLayout={onLayout}
      style={[
        {
          backgroundColor: spec.surface ?? undefined,
          borderRadius: spec.radius * k,
          overflow: "hidden",
          minHeight: minHeight ?? entry.region.h * k,
        },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: "absolute", left: 0, top: 0, right: 0, height: Math.max(entry.region.h * k, 0), overflow: "hidden" }}
      >
        <Layers spec={spec} k={k} />
        {spec.scrim !== null && <Scrim scrim={spec.scrim} />}
      </View>
      {children}
    </View>
  );
}
