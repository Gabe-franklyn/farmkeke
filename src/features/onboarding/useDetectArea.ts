// "Use my current location" (003) and "Use my location" (004): asks for
// permission only when tapped, matches the position to a delivery area and
// continues to Home, or opens 005 for a place outside the delivery areas.
// A refusal opens the manual choice (004) so the shopper can carry on.
import { api } from "@convex/_generated/api";
import { useConvex } from "convex/react";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useState } from "react";
import { usePrefs } from "@/store/prefs";

/** onDenied may return a message to show instead of navigating. */
export function useDetectArea({ onDenied }: { onDenied: () => string | void }) {
  const convex = useConvex();
  const setArea = usePrefs((s) => s.setArea);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const detect = async () => {
    setProblem(null);
    setBusy(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        const message = onDenied();
        if (typeof message === "string") setProblem(message);
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = position.coords;
      let match = await convex.query(api.areas.matchLocation, { latitude, longitude });
      const [place] = match.kind === "served" ? [] : await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
      // Between area circles but inside a state we serve: the nearest area there
      if (match.kind !== "served" && place?.region) {
        match = await convex.query(api.areas.matchLocation, { latitude, longitude, state: place.region });
      }
      if (match.kind === "served") {
        setArea({
          serviceAreaId: match.area._id,
          name: match.area.name,
          state: match.area.state,
          lga: match.area.lga,
        });
        router.replace("/home");
        return;
      }
      router.push({
        pathname: "/outside-area",
        params: {
          place: place?.city ?? place?.subregion ?? place?.region ?? "",
          state: place?.region ?? "",
          latitude: String(latitude),
          longitude: String(longitude),
        },
      });
    } catch {
      setProblem("We couldn't find your location. Choose your area instead.");
    } finally {
      setBusy(false);
    }
  };

  return { detect, busy, problem };
}
