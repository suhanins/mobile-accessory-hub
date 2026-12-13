import React from "react";
import { View } from "react-native";
import Svg, { Path, Rect, Circle, Line } from "react-native-svg";

export function normalizeCategoryKey(nameOrIcon = "") {
  const s = String(nameOrIcon).toLowerCase().trim();
  if (s.includes("headphone") || s.includes("headset") || s === "headphones") {
    return "headphones";
  }
  if (s.includes("earbud") || s.includes("airpod") || s.includes("tws") || s.includes("earphone")) {
    return "earbuds";
  }
  if (s.includes("power") || s.includes("bank") || s.includes("battery") || s === "powerbank") {
    return "powerbank";
  }
  if (s.includes("charger") || s.includes("adapter") || s.includes("plug") || s === "charger") {
    return "charger";
  }
  if (s.includes("cable") || s.includes("wire") || s.includes("cord") || s.includes("usb") || s.includes("type-c")) {
    return "cable";
  }
  if (s.includes("case") || s.includes("cover") || s.includes("back")) {
    return "case";
  }
  if (s.includes("glass") || s.includes("screen") || s.includes("protector") || s.includes("guard")) {
    return "screen";
  }
  if (s.includes("speaker") || s.includes("audio") || s.includes("sound")) {
    return "speaker";
  }
  return "accessory";
}

export const CATEGORY_PRESETS = [
  { key: "headphones", label: "Headphones" },
  { key: "charger", label: "Charger" },
  { key: "powerbank", label: "Power Bank" },
  { key: "cable", label: "Data Cable" },
  { key: "earbuds", label: "Earbuds" },
  { key: "case", label: "Phone Case" },
  { key: "screen", label: "Screen Guard" },
  { key: "speaker", label: "Speaker" },
];

export default function CategoryIcon({ category, icon, size = 24, color = "#10B981" }) {
  const kind = normalizeCategoryKey(category || icon || "");

  return (
    <View style={{ width: size, height: size, justifyContent: "center", alignItems: "center" }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {kind === "headphones" && (
          <>
            <Path
              d="M4 13v-2a8 8 0 0 1 16 0v2"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <Rect
              x="3"
              y="12"
              width="4"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
            <Rect
              x="17"
              y="12"
              width="4"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
          </>
        )}

        {kind === "powerbank" && (
          <>
            <Rect
              x="5"
              y="3"
              width="14"
              height="18"
              rx="3"
              stroke={color}
              strokeWidth="2"
            />
            <Line x1="9" y1="7" x2="15" y2="7" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <Circle cx="9" cy="15" r="1.3" fill={color} />
            <Circle cx="13" cy="15" r="1.3" fill={color} />
            <Path d="M12 10.5L10.5 12.5H13.5L12 14.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {kind === "charger" && (
          <>
            <Line x1="9" y1="2" x2="9" y2="6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <Line x1="15" y1="2" x2="15" y2="6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <Rect
              x="6"
              y="6"
              width="12"
              height="9"
              rx="2.5"
              stroke={color}
              strokeWidth="2"
            />
            <Path
              d="M12 15v3a3 3 0 0 0 3 3h1"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {kind === "cable" && (
          <>
            <Path
              d="M7 5h4v4H7zM13 15h4v4h-4z"
              stroke={color}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <Line x1="8" y1="3" x2="8" y2="5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
            <Line x1="10" y1="3" x2="10" y2="5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
            <Path
              d="M9 9v3a3 3 0 0 0 3 3h3"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {kind === "earbuds" && (
          <>
            <Circle cx="8" cy="10" r="4" stroke={color} strokeWidth="2" />
            <Path d="M10 13v7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <Circle cx="17" cy="9" r="3.5" stroke={color} strokeWidth="1.8" />
            <Path d="M18.5 12v6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}

        {kind === "case" && (
          <>
            <Rect
              x="6"
              y="2.5"
              width="12"
              height="19"
              rx="3"
              stroke={color}
              strokeWidth="2"
            />
            <Rect
              x="8.5"
              y="5"
              width="5"
              height="5"
              rx="1.5"
              stroke={color}
              strokeWidth="1.6"
            />
            <Circle cx="10.2" cy="6.7" r="0.8" fill={color} />
          </>
        )}

        {kind === "screen" && (
          <>
            <Rect
              x="6"
              y="3"
              width="12"
              height="18"
              rx="2.5"
              stroke={color}
              strokeWidth="2"
            />
            <Line x1="9" y1="14" x2="15" y2="8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
            <Line x1="11" y1="16" x2="15" y2="12" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}

        {kind === "speaker" && (
          <>
            <Rect
              x="6"
              y="2.5"
              width="12"
              height="19"
              rx="3"
              stroke={color}
              strokeWidth="2"
            />
            <Circle cx="12" cy="7.5" r="2" stroke={color} strokeWidth="1.8" />
            <Circle cx="12" cy="14.5" r="3.5" stroke={color} strokeWidth="1.8" />
            <Circle cx="12" cy="14.5" r="1" fill={color} />
          </>
        )}

        {kind === "accessory" && (
          <>
            <Rect
              x="4"
              y="4"
              width="7"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
            <Rect
              x="13"
              y="4"
              width="7"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
            <Rect
              x="4"
              y="13"
              width="7"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
            <Rect
              x="13"
              y="13"
              width="7"
              height="7"
              rx="2"
              stroke={color}
              strokeWidth="2"
            />
          </>
        )}
      </Svg>
    </View>
  );
}