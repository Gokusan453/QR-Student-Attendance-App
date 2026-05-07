import { Colors, Fonts, Spacing } from "@style/theme";

export const authStyles = {
  screen: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing["xl"],
    paddingBottom: Spacing["2xl"],
    alignItems: "stretch" as const,
  },
  hero: {
    alignItems: "flex-start" as const,
    marginLeft: 0,
    marginBottom: Spacing["2xl"],
  },
  title: {
    marginBottom: Spacing["3xl"],
    textAlign: "center" as const,
  },
  logo: {
    width: 150,
    height: 150,
    top: 20,
    marginHorizontal: "auto" as const,
    resizeMode: "contain" as const,
  },
  form: {
    width: "100%" as const,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.gray["200"],
    borderRadius: 16,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.gray["900"],
  },
  helper: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.gray["400"],
  },
  placeholder: {
    color: Colors.gray["500"],
  },
  button: {
    marginTop: Spacing.xl,
    borderRadius: 24,
    minHeight: 48,
  },
  footer: {
    alignItems: "center" as const,
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.gray["700"],
  },
  footerLink: {
    color: Colors.primary["500"],
    fontFamily: Fonts.semiBold,
  },
};
