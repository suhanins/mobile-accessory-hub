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
  void isDark;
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