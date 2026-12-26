export const HUB_THEME = {
  palette: {
    black: "#111111",
    tabBg: "#111111",
    tabText: "#FFFFFF",
    pageBg: "#FFFFFF",
    cardBg: "#FFFFFF",
    surfaceTint: "#FFF0F6",
    inputBg: "#F7F7F7",
    border: "#E5E5E5",
    textPrimary: "#111111",
    textSecondary: "#4A4A4A",
    pink: "#E80071",
    pinkSoft: "#FFE4F0",
    pinkDark: "#C2005B",
    dangerBg: "#FFE4EC",
    dangerText: "#B0003A",
  },
  radii: {
    banner: 8,
    card: 10,
    input: 8,
    pill: 999,
  },
};

export function getHubTokens(colors, isDark) {
  const p = HUB_THEME.palette;
  const safeColors = colors || {};
  if (isDark) {
    return {
      pageBg: safeColors.background || "#000000",
      cardBg: safeColors.surface || "#141414",
      surfaceTint: safeColors.surfaceAlt || "#1F141A",
      inputBg: "#1C1C1E",
      borderColor: safeColors.border || "#2C2C2E",
      textPrimary: safeColors.text || "#FFFFFF",
      textSecondary: safeColors.textMuted || "#B8B8C2",
      accent: safeColors.primary || p.pink,
      accentSoft: "#2A1220",
      accentText: "#FF66B2",
      tabBg: "#111111",
      tabText: "#FFFFFF",
      ctaBg: safeColors.primary || p.pink,
      ctaText: "#FFFFFF",
      dangerBg: safeColors.dangerSoft || "#3A111D",
      dangerText: safeColors.danger || "#FF6B8B",
    };
  }
  return {
    pageBg: p.pageBg,
    cardBg: p.cardBg,
    surfaceTint: p.surfaceTint,
    inputBg: p.inputBg,
    borderColor: p.border,
    textPrimary: p.textPrimary,
    textSecondary: p.textSecondary,
    accent: p.pink,
    accentSoft: p.pinkSoft,
    accentText: p.pinkDark,
    tabBg: p.tabBg,
    tabText: p.tabText,
    ctaBg: p.pink,
    ctaText: "#FFFFFF",
    dangerBg: safeColors.dangerSoft || p.dangerBg,
    dangerText: safeColors.danger || p.dangerText,
  };
}
