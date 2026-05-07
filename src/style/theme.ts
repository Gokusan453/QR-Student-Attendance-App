import { DefaultTheme } from "@react-navigation/native";

const Primary = {
  "50": "#FEF3E9",
  "100": "#FDE7D3",
  "200": "#FBCFA8",
  "300": "#F8B67D",
  "400": "#F69E57",
  "500": "#F58732",
  "600": "#D8691E",
  "700": "#AD5418",
  "800": "#823F12",
  "900": "#572A0C",
  "950": "#2E1606",
};

const Gray = {
  50: "#fafafa",
  100: "#f4f4f5",
  200: "#e4e4e7",
  300: "#d4d4d8",
  400: "#a1a1aa",
  500: "#71717a",
  600: "#52525b",
  700: "#3f3f46",
  800: "#27272a",
  900: "#18181b",
  950: "#09090b",
};

export const Colors = {
  primary: {
    ...Primary,
  },
  gray: { ...Gray },
  success: {
    "50": "#f0fdf4",
    "100": "#dcfce7",
    "200": "#bbf7d0",
    "300": "#86efac",
    "400": "#4ade80",
    "500": "#22c55e",
    "600": "#16a34a",
    "700": "#15803d",
    "800": "#166534",
    "900": "#14532d",
    "950": "#052e16",
  },
  error: {
    "50": "#fef2f2",
    "100": "#fee2e2",
    "200": "#fecaca",
    "300": "#fca5a5",
    "400": "#f87171",
    "500": "#ef4444",
    "600": "#dc2626",
    "700": "#b91c1c",
    "800": "#991b1b",
    "900": "#7f1d1d",
    "950": "#450a0a",
  },
  white: "#ffffff",
  black: "#000000",

  text: Primary["950"],
  lightText: Gray["400"],
  headerText: Primary["50"],
  ripple: "rgba(0, 0, 0, 0.1)",
};

// Dark mode color scheme
export const DarkColors = {
  background: "#0a0a0a",
  card: "#1a1a1a",
  cardElevated: "#242424",
  border: "#2a2a2a",
  text: "#f5f5f5",
  textSecondary: "#a0a0a0",
  textTertiary: "#6b6b6b",
  primary: Primary["500"],
  success: "#22c55e",
  error: "#ef4444",
  warning: "#f59e0b",
};

// Light mode color scheme
export const LightColors = {
  background: Gray[50],
  card: Colors.white,
  cardElevated: Colors.white,
  border: Gray[200],
  text: Colors.text,
  textSecondary: Gray[600],
  textTertiary: Gray[400],
  primary: Primary["500"],
  success: Colors.success["500"],
  error: Colors.error["500"],
  warning: "#f59e0b",
};

// Theme-aware color getter
export const getThemeColors = (isDark: boolean) => {
  return isDark ? DarkColors : LightColors;
};

export const Fonts = {
  regular: "fira-sans",
  semiBold: "fira-sans-semi-bold",
  bold: "fira-sans-bold",
};

export const Spacing = {
  "2xs": 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
  "4xl": 64,
  "5xl": 80,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  default: 16,
  md: 18,
  lg: 20,
  xl: 23,
  xxl: 24,
  xxxl: 28,
};

export const Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary["500"],
    background: Colors.primary["50"],
    card: Colors.primary["500"],
    tint: Colors.primary["500"],
    icon: Colors.primary["500"],
  },
};

export const DefaultScreenOptions = {
  tabBarStyle: {
    backgroundColor: Colors.white,
  },
  headerTitleStyle: {
    fontFamily: Fonts.regular,
  },
  headerRightContainerStyle: {
    paddingRight: Spacing.md,
  },
  tabBarLabelStyle: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
  },
  headerTintColor: Colors.white,
  tabBarInactiveTintColor: Colors.gray["400"],
};
