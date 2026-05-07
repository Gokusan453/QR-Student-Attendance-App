import { Colors, Fonts, FontSizes, Spacing } from "@style/theme";
import { StyleSheet } from "react-native";

export const attandancesStyles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    backgroundColor: Colors.white,
    color: Colors.text,
  },
  calendarButton: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: 8,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  clearButton: {
    height: 50,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.gray[200],
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  clearButtonText: {
    color: Colors.gray[700],
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing["2xs"],
    flexWrap: "wrap",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.gray[300],
    backgroundColor: Colors.gray[50],
    gap: Spacing["2xs"],
  },
  filterButtonActive: {
    backgroundColor: Colors.primary["500"],
    borderColor: Colors.primary["500"],
  },
  filterButtonPresent: {
    backgroundColor: Colors.success["500"],
    borderColor: Colors.success["500"],
  },
  filterButtonAbsent: {
    backgroundColor: Colors.error["500"],
    borderColor: Colors.error["500"],
  },
  filterButtonText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: Colors.text,
  },
  filterButtonTextActive: {
    color: Colors.white,
  },
  courseCard: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.gray[200],
  },
  courseCardPresent: {
    backgroundColor: Colors.success["50"],
    borderColor: Colors.success["500"],
  },
  courseCardAbsent: {
    backgroundColor: Colors.error["50"],
    borderColor: Colors.error["500"],
  },
  courseCardUpcoming: {
    backgroundColor: Colors.gray[50],
    borderColor: Colors.gray[300],
  },
  courseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  courseHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  courseCode: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.primary["500"],
  },
  courseDate: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.gray[600],
  },
  courseName: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  courseDetails: {
    gap: Spacing.xs,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  detailText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.gray[700],
  },
  studentCard: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.gray[200],
  },
  studentCardPresent: {
    backgroundColor: Colors.success["50"],
    borderColor: Colors.success["500"],
  },
  studentCardAbsent: {
    backgroundColor: Colors.error["50"],
    borderColor: Colors.error["500"],
  },
  studentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  studentName: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  studentStatus: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.gray[600],
  },
  studentDetails: {
    gap: Spacing.xs,
  },
  goneHomeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: Colors.error["500"],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  goneHomeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: Colors.white,
  },
  courseFilterContainer: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  courseFilterChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: Spacing.xs,
  },
  courseFilterChipActive: {
    backgroundColor: Colors.primary["500"],
  },
  courseFilterChipInactive: {
    backgroundColor: Colors.gray[200],
  },
  courseFilterChipText: {
    fontWeight: "600",
    fontSize: FontSizes.xs,
  },
  courseFilterChipTextActive: {
    color: Colors.white,
  },
  courseFilterChipTextInactive: {
    color: Colors.gray[800],
  },
  compactCourseCard: {
    padding: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  compactCourseCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  compactCourseIcon: {
    marginRight: Spacing.sm,
  },
  compactCourseName: {
    fontSize: FontSizes.md,
    fontWeight: "600",
    color: Colors.text,
  },
  compactCourseDate: {
    fontSize: FontSizes.xs,
    color: Colors.gray[600],
  },
  dayNavigationContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  dayNavButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  dayNavButtonDisabled: {
    opacity: 0.4,
  },
  dayNavButtonText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.primary["500"],
  },
  dayNavButtonTextDisabled: {
    color: Colors.gray[300],
  },
  currentDateDisplay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  currentDateText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: "center",
  },
});

// Attendances Detail Page Styles
export const attendancesDetailStyles = StyleSheet.create({
  heroSection: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    alignItems: "center",
  },
  heroIcon: {
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: Colors.white,
    marginTop: 0,
  },
  heroDate: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.white,
    opacity: 0.9,
    marginTop: 0,
  },
  courseNameCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  courseNameText: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: "center",
  },
  sectionCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  sectionCardBottom: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  detailsContainer: {
    gap: Spacing.sm,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary["100"],
    alignItems: "center",
    justifyContent: "center",
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.regular,
    color: Colors.gray[600],
  },
  detailValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.text,
    marginTop: 2,
  },
  detailSubValue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.regular,
    color: Colors.gray[600],
  },
  teachersContainer: {
    gap: Spacing.sm,
  },
});
