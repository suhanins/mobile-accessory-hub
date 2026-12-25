export const HUB_THEME = {
  palette: {
    charcoal: "#111111",
    charcoalDark: "#FFFFFF",
    pageLight: "#FFFFFF",
    pageDark: "#FFFFFF",
    surfaceLight: "#FFFFFF",
    surfaceTintLight: "#FFF0F6",
    surfaceTintDark: "#FFF0F6",
    borderLight: "#E5E5E5",
    borderDark: "#E5E5E5",
    textLight: "#111111",
    textDark: "#111111",
    mutedLight: "#555555",
    mutedDark: "#555555",
    rose: "#E80071",
    roseSoft: "#FFE4F0",
    roseText: "#C2005B",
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
    pageBg: p.pageLight,
    cardBg: p.surfaceLight,
    surfaceTint: p.surfaceTintLight,
    inputBg: "#F7F7F7",
    borderColor: p.borderLight,
    textPrimary: p.textLight,
    textSecondary: p.mutedLight,
    accent: p.rose,
    accentSoft: p.roseSoft,
    accentText: p.roseText,
    ctaBg: "#111111",
    ctaText: "#FFFFFF",
    dangerBg: safeColors.dangerSoft || "#FFE4EC",
    dangerText: safeColors.danger || "#B0003A",
  };
}
