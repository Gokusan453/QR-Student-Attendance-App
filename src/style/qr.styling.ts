import { Spacing } from "@style/theme";
import { StyleSheet } from "react-native";

export const qrStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  camera: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: Spacing.xl,
  },
  description: {
    marginTop: Spacing.xl,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  qrContainer: {
    padding: Spacing.xl,
    backgroundColor: "white",
    borderRadius: Spacing.md,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  scanAgainButton: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  overlay: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  overlayText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 5,
  },
  messageBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  messageText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});
