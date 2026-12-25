export const HUB_THEME = {
  palette: {
    charcoal: "#242224",
    charcoalDark: "#1C1A1D",
    pageLight: "#F6F2F4",
    pageDark: "#121113",
    surfaceLight: "#FFFFFF",
    surfaceTintLight: "#EFE9EC",
    surfaceTintDark: "#151316",
    borderLight: "#E6DCE1",
    borderDark: "#332E33",
    textLight: "#242224",
    textDark: "#F5F2F4",
    mutedLight: "#6F686D",
    mutedDark: "#A9A1A7",
    rose: "#C84B6B",
    roseSoft: "#F3DCE3",
    roseText: "#9E3B56",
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
  return {
    pageBg: isDark ? p.pageDark : p.pageLight,
    cardBg: isDark ? p.charcoalDark : p.surfaceLight,
    surfaceTint: isDark ? p.surfaceTintDark : p.surfaceTintLight,
    inputBg: isDark ? "#232024" : "#EAE4E8",
    borderColor: isDark ? p.borderDark : p.borderLight,
    textPrimary: isDark ? p.textDark : p.textLight,
    textSecondary: isDark ? p.mutedDark : p.mutedLight,
    accent: p.rose,
    accentSoft: p.roseSoft,
    accentText: p.roseText,
    ctaBg: p.charcoal,
    ctaText: "#FFFFFF",
    dangerBg: colors?.dangerSoft || "#FDE8EE",
    dangerText: colors?.danger || "#9E2A47",
  };
}