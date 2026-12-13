import React from "react";
import { View, Text } from "react-native";

export default function AppIcon({ name, size = 20, color = "#0F172A", style }) {
  const s = size;
  const stroke = Math.max(1.6, s * 0.09);

  if (name === "sun") {
    const core = s * 0.44;
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        {[0, 45, 90, 135].map((deg) => (
          <View
            key={deg}
            style={{
              position: "absolute",
              width: s * 0.9,
              height: stroke,
              backgroundColor: color,
              transform: [{ rotate: `${deg}deg` }],
              opacity: 0.45,
            }}
          />
        ))}
        <View
          style={{
            width: core,
            height: core,
            borderRadius: core / 2,
            borderWidth: stroke,
            borderColor: color,
          }}
        />
      </View>
    );
  }

  if (name === "moon") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.72,
            height: s * 0.72,
            borderRadius: s * 0.36,
            borderWidth: stroke,
            borderColor: color,
            borderRightColor: "transparent",
            transform: [{ rotate: "-35deg" }],
          }}
        />
      </View>
    );
  }

  if (name === "smartphone") {
    return (
      <View
        style={[
          {
            width: s * 0.64,
            height: s * 0.94,
            borderRadius: s * 0.16,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: s * 0.12,
          },
          style,
        ]}
      >
        <View style={{ width: s * 0.22, height: stroke, backgroundColor: color, borderRadius: 2 }} />
        <View style={{ width: stroke * 1.3, height: stroke * 1.3, borderRadius: 4, backgroundColor: color }} />
      </View>
    );
  }

  if (name === "shopping-bag" || name === "cart") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.36,
            height: s * 0.26,
            borderTopLeftRadius: s * 0.18,
            borderTopRightRadius: s * 0.18,
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderColor: color,
            marginBottom: -1,
          }}
        />
        <View
          style={{
            width: s * 0.72,
            height: s * 0.56,
            borderRadius: s * 0.12,
            borderWidth: stroke,
            borderColor: color,
          }}
        />
      </View>
    );
  }

  if (name === "sliders") {
    return (
      <View
        style={[
          { width: s, height: s, justifyContent: "space-evenly", paddingHorizontal: s * 0.1 },
          style,
        ]}
      >
        {[0.25, 0.7, 0.4].map((pos, idx) => (
          <View key={idx} style={{ justifyContent: "center" }}>
            <View style={{ height: stroke, backgroundColor: color, borderRadius: 2 }} />
            <View
              style={{
                position: "absolute",
                left: `${pos * 75}%`,
                width: s * 0.22,
                height: s * 0.22,
                borderRadius: s * 0.11,
                borderWidth: stroke,
                borderColor: color,
              }}
            />
          </View>
        ))}
      </View>
    );
  }

  if (name === "user-check" || name === "user") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.38,
            height: s * 0.38,
            borderRadius: s * 0.19,
            borderWidth: stroke,
            borderColor: color,
            marginBottom: s * 0.06,
          }}
        />
        <View
          style={{
            width: s * 0.68,
            height: s * 0.32,
            borderTopLeftRadius: s * 0.34,
            borderTopRightRadius: s * 0.34,
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderColor: color,
          }}
        />
      </View>
    );
  }

  if (name === "lock") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.42,
            height: s * 0.3,
            borderTopLeftRadius: s * 0.21,
            borderTopRightRadius: s * 0.21,
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderColor: color,
          }}
        />
        <View
          style={{
            width: s * 0.68,
            height: s * 0.48,
            borderRadius: s * 0.12,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View style={{ width: stroke * 1.4, height: s * 0.16, backgroundColor: color, borderRadius: 2 }} />
        </View>
      </View>
    );
  }

  if (name === "home") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.56,
            height: s * 0.56,
            borderTopWidth: stroke,
            borderLeftWidth: stroke,
            borderColor: color,
            transform: [{ rotate: "45deg" }],
            marginBottom: -s * 0.24,
          }}
        />
        <View
          style={{
            width: s * 0.62,
            height: s * 0.44,
            borderWidth: stroke,
            borderTopWidth: 0,
            borderColor: color,
            borderBottomLeftRadius: 3,
            borderBottomRightRadius: 3,
          }}
        />
      </View>
    );
  }

  if (name === "search") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.58,
            height: s * 0.58,
            borderRadius: s * 0.29,
            borderWidth: stroke,
            borderColor: color,
            marginRight: s * 0.14,
            marginBottom: s * 0.14,
          }}
        />
        <View
          style={{
            position: "absolute",
            right: s * 0.14,
            bottom: s * 0.2,
            width: s * 0.28,
            height: stroke,
            backgroundColor: color,
            transform: [{ rotate: "45deg" }],
          }}
        />
      </View>
    );
  }

  if (name === "box" || name === "package") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.74,
            height: s * 0.68,
            borderRadius: s * 0.12,
            borderWidth: stroke,
            borderColor: color,
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: "100%",
              height: stroke,
              backgroundColor: color,
              marginTop: s * 0.2,
            }}
          />
        </View>
      </View>
    );
  }

  if (name === "chat") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.76,
            height: s * 0.6,
            borderRadius: s * 0.16,
            borderBottomLeftRadius: 2,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: "center",
            paddingHorizontal: s * 0.16,
            gap: s * 0.08,
          }}
        >
          <View style={{ height: stroke, width: "80%", backgroundColor: color }} />
          <View style={{ height: stroke, width: "55%", backgroundColor: color }} />
        </View>
      </View>
    );
  }

  if (name === "bell") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View
          style={{
            width: s * 0.58,
            height: s * 0.56,
            borderTopLeftRadius: s * 0.29,
            borderTopRightRadius: s * 0.29,
            borderWidth: stroke,
            borderColor: color,
          }}
        />
        <View style={{ width: s * 0.76, height: stroke, backgroundColor: color, marginTop: -stroke }} />
        <View style={{ width: s * 0.2, height: s * 0.1, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: color, marginTop: 1 }} />
      </View>
    );
  }

  if (name === "image") {
    return (
      <View
        style={[
          {
            width: s * 0.82,
            height: s * 0.68,
            borderRadius: s * 0.12,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: "flex-end",
            overflow: "hidden",
            padding: s * 0.08,
          },
          style,
        ]}
      >
        <View
          style={{
            position: "absolute",
            top: s * 0.12,
            right: s * 0.14,
            width: s * 0.14,
            height: s * 0.14,
            borderRadius: s * 0.07,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            width: s * 0.36,
            height: s * 0.36,
            borderTopWidth: stroke,
            borderLeftWidth: stroke,
            borderColor: color,
            transform: [{ rotate: "45deg" }],
            marginBottom: -s * 0.22,
            marginLeft: s * 0.04,
          }}
        />
      </View>
    );
  }

  if (name === "camera") {
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center" }, style]}>
        <View style={{ width: s * 0.32, height: s * 0.12, borderTopLeftRadius: 3, borderTopRightRadius: 3, borderWidth: stroke, borderBottomWidth: 0, borderColor: color }} />
        <View
          style={{
            width: s * 0.82,
            height: s * 0.56,
            borderRadius: s * 0.12,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View style={{ width: s * 0.28, height: s * 0.28, borderRadius: s * 0.14, borderWidth: stroke, borderColor: color }} />
        </View>
      </View>
    );
  }

  if (name === "grid") {
    const box = s * 0.3;
    return (
      <View style={[{ width: s, height: s, justifyContent: "center", alignItems: "center", gap: s * 0.12 }, style]}>
        <View style={{ flexDirection: "row", gap: s * 0.12 }}>
          <View style={{ width: box, height: box, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
          <View style={{ width: box, height: box, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
        </View>
        <View style={{ flexDirection: "row", gap: s * 0.12 }}>
          <View style={{ width: box, height: box, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
          <View style={{ width: box, height: box, borderRadius: 3, borderWidth: stroke, borderColor: color }} />
        </View>
      </View>
    );
  }

  const glyphs = {
    "arrow-left": "←",
    "chevron-right": "›",
    phone: "✆",
    eye: "◉",
    "eye-off": "◌",
    heart: "♡",
    "heart-filled": "♥",
    check: "✓",
    plus: "+",
    refresh: "↻",
    tag: "◈",
  };

  return (
    <Text
      style={[
        {
          color,
          fontSize: size * 0.92,
          fontWeight: "600",
          lineHeight: size,
          textAlign: "center",
        },
        style,
      ]}
    >
      {glyphs[name] || "◈"}
    </Text>
  );
}