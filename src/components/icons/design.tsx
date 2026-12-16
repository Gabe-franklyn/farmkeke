// The redesign's icon set (Farmkeke-Design-v3/Assets/Icons): 24pt line icons
// drawn at a 1.8 stroke, tinted at runtime. Generated from the SVG masters.
import { memo } from "react";
import Svg, { Circle, G, Path } from "react-native-svg";
import { palettes, useScheme } from "@/theme/theme";
import type { IconComponent, IconProps } from "./index";

function line(paths: readonly string[], name: string): IconComponent {
  const Icon = memo(function Icon({ size = 24, color, strokeWidth = 1.8, fill, accessibilityLabel }: IconProps) {
    const scheme = useScheme();
    const stroke = color ?? palettes[scheme].text;
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={accessibilityLabel !== undefined ? true : undefined} accessibilityLabel={accessibilityLabel}>
        {paths.map((d, i) => (
          <Path key={i} d={d} stroke={stroke} fill={fill ?? "none"} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Svg>
    );
  });
  Icon.displayName = name;
  return Icon as unknown as IconComponent;
}

export const DAccount = line(["M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14Q20 14 20 21Z"], "DAccount");
export const DCart = line(["M2 3H5L8 16H19L22 7H6M10 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0"], "DCart");
export const DCategories = line(["M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z"], "DCategories");
export const DHome = line(["M3 10L12 3L21 10V21H15V14H9V21H3Z"], "DHome");
export const DOrders = line(["M4 5H20V22L16 20L12 22L8 20L4 22ZM8 10H16M8 14H14M9 3H15"], "DOrders");
export const DApple = line(["M12 8C1 2 1 16 7 21Q9 22 12 21Q15 22 17 21C23 16 23 2 12 8ZM12 8Q12 4 9 2M13 5Q13 1 18 2Q17 5 13 5"], "DApple");
export const DArrow = line(["M3 12H21M14 5L21 12L14 19"], "DArrow");
export const DBack = line(["M15 4L7 12L15 20"], "DBack");
export const DBell = line(["M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4ZM10 20Q12 23 14 20"], "DBell");
export const DCamera = line(["M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13"], "DCamera");
export const DCard = line(["M2 5H22V19H2ZM2 10H22M6 15H10"], "DCard");
export const DChart = line(["M4 20V13M12 20V4M20 20V9"], "DChart");
export const DChat = line(["M21 11C21 16 17 19 12 19L6 22L7 18C-1 14 2 3 12 3Q21 3 21 11Z"], "DChat");
export const DCheck = line(["M5 12L10 17L19 7"], "DCheck");
export const DClock = line(["M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 14"], "DClock");
export const DClose = line(["M6 6L18 18M18 6L6 18"], "DClose");
export const DDelete = line(["M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17"], "DDelete");
export const DDoc = line(["M5 2H14L20 8V22H5ZM14 2V8H20M9 12H16M9 16H14"], "DDoc");
export const DDown = line(["M6 9L12 15 18 9"], "DDown");
export const DEgg = line(["M10 20C0 20 4 4 10 2C14 3 16 10 16 14Q16 20 10 20ZM16 8Q22 10 22 16Q22 22 14 21"], "DEgg");
export const DEye = line(["M2 12Q12 -3 22 12Q12 27 2 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12"], "DEye");
export const DFilter = line(["M3 7H7M11 7H21M3 17H13M17 17H21M11 7A2 2 0 1 1 7 7A2 2 0 1 1 11 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17"], "DFilter");
export const DFish = line(["M6 12Q12 2 22 12Q12 22 6 12L2 16V8ZM17 8Q14 12 17 16M19 12h.3M10 8L9 5L15 7"], "DFish");
export const DGrain = line(["M12 22V8M12 9Q7 5 12 1Q17 5 12 9M12 14Q5 14 5 8Q12 8 12 14M12 14Q19 14 19 8Q12 8 12 14M12 20Q5 20 5 14Q12 14 12 20M12 20Q19 20 19 14Q12 14 12 20"], "DGrain");
export const DGuide = line(["M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20"], "DGuide");
export const DHeart = line(["M12 21L4 13C-2 6 6 0 12 6C18 0 26 6 20 13Z"], "DHeart");
export const DHelp = line(["M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9C9 4 18 6 14 11L12 13V14M12 17v.2"], "DHelp");
export const DInfo = line(["M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11V17M12 7V7.5"], "DInfo");
export const DLeaf = line(["M4 18C-1 6 15 7 20 2C22 14 17 23 6 19M2 22L15 10M10 14V10M10 14L15 15"], "DLeaf");
export const DLock = line(["M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17"], "DLock");
export const DMail = line(["M2 5H22V19H2ZM2 5L12 13L22 5"], "DMail");
export const DMic = line(["M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18V22M9 22H15"], "DMic");
export const DMinus = line(["M5 12H19"], "DMinus");
export const DNuts = line(["M3 13C3 9 7 10 9 6Q14 -1 20 5Q25 11 18 14Q15 15 14 18Q11 24 5 20Q2 18 3 13ZM8 9L15 16M7 15L9 17M14 6L17 9"], "DNuts");
export const DPepper = line(["M3 19C12 17 10 7 15 6C23 5 23 22 3 19ZM16 6Q16 2 21 2M13 8L16 10L20 9"], "DPepper");
export const DPhone = line(["M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2ZM10 18H14"], "DPhone");
export const DPin = line(["M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10"], "DPin");
export const DPlus = line(["M5 12H19M12 5V19"], "DPlus");
export const DRight = line(["M9 5L16 12 9 19"], "DRight");
export const DSearch = line(["M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22"], "DSearch");
export const DStar = line(["M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z"], "DStar");
export const DStore = line(["M3 11L5 4H19L21 11Q18 15 15 11Q12 15 9 11Q6 15 3 11M5 14V21H19V14M10 21V16H14V21"], "DStore");
export const DSupport = line(["M3 15V11a9 9 0 0 1 18 0V16Q21 21 15 21H12M3 11H7V18H5Q3 18 3 16ZM21 11H17V18H19"], "DSupport");
export const DTruck = line(["M2 6H15V17H10M5 17H2V6M15 10H19L22 14V17H20M15 17H16M10 18A2.5 2.5 0 1 1 5 18A2.5 2.5 0 1 1 10 18M20 18A2 2 0 1 1 16 18A2 2 0 1 1 20 18"], "DTruck");
export const DWifi = line(["M2 8Q12 0 22 8M5 12Q12 6 19 12M8 16Q12 12 16 16M11 20H13"], "DWifi");

/** Current location: a target with a filled centre (003, 004). */
export const DLocate = memo(function DLocate({ size = 24, color, strokeWidth = 1.8, accessibilityLabel }: IconProps) {
  const scheme = useScheme();
  const stroke = color ?? palettes[scheme].text;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={accessibilityLabel !== undefined ? true : undefined} accessibilityLabel={accessibilityLabel}>
      <G stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" fill="none">
        <Path d="M12 1.8V5 M12 19V22.2 M1.8 12H5 M19 12H22.2" />
        <Circle cx="12" cy="12" r="7.4" />
        <Circle cx="12" cy="12" r="2.35" fill={stroke} stroke="none" />
      </G>
    </Svg>
  );
}) as unknown as IconComponent;

/** Appearance: a circle split light and dark (not in the v3 master set; drawn to match its 1.8 line). */
export const DAppearance = line(["M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 3V21M12 7.5H16.5M12 12H19.5M12 16.5H16.5"], "DAppearance");
