import { useTheme } from "@/src/context/ThemeContext";
import { attandancesStyles } from "@/src/style/attendances.styling";
import { getThemeColors } from "@/src/style/theme";
import { getAttendances } from "@core/modules/attendances/api.attendances";
import { AttendanceWithProfile } from "@core/modules/attendances/types.attendances";
import { getCourses } from "@core/modules/courses/api.courses";
import { CourseWithCampus } from "@core/modules/courses/types.courses";
import { API } from "@core/network/supabase/api";
import ErrorMessage from "@design/Alert/ErrorMessage";
import AnimatedListItem from "@design/List/AnimatedListItem";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import { AttendanceCardSkeleton } from "@design/Loading/SkeletonLoader";
import AnimatedTabView from "@design/View/AnimatedTabView";
import DefaultView from "@design/View/DefaultView";
import EmptyView from "@design/View/EmptyView";
import { Ionicons } from "@expo/vector-icons";
import useUser from "@functional/auth/useUser";
import { useFeedback } from "@functional/feedback/useFeedback";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Colors } from "@style/theme";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

type FilterStatus = "all" | "present" | "absent" | "upcoming";

const ALLOWED_COURSES = [
  "Agile Skills",
  "Programming 6: Mobile",
  "@Work 3: Multidisciplinary Web Projects",
];

const AttendancesLayout = () => {
  const router = useRouter();
  const user = useUser();
  const feedback = useFeedback();
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);
  const [courses, setCourses] = useState<CourseWithCampus[] | null>(null);
  const [attendances, setAttendances] = useState<
    AttendanceWithProfile[] | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState<Date>(new Date()); // Current viewing date
  const [showAllDates, setShowAllDates] = useState<boolean>(false); // Track if "All" filter is active
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === "student") {
      // Students see courses
      Promise.all([getCourses(), getAttendances()])
        .then(([coursesData, attendancesData]) => {
          setCourses(coursesData);
          setAttendances(attendancesData);
        })
        .catch((err) => {
          setError(
            err.message || "Er ging iets mis bij het ophalen van de gegevens."
          );
        });
    } else {
      // Docents see student attendances
      fetchAttendances();

      // Realtime subscription for docents
      const subscription = API.channel("attendances-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "attendances" },
          (payload) => {
            fetchAttendances();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchAttendances = async () => {
    try {
      const attendancesData = await getAttendances();
      setAttendances(attendancesData);
    } catch (err: any) {
      setError(
        err.message || "Er ging iets mis bij het ophalen van de aanwezigheden."
      );
    }
  };

  const handleMarkAsGoneHome = async (
    attendanceId: number,
    studentName: string
  ) => {
    try {
      const { error } = await API.from("attendances")
        .update({
          is_present: false,
          check_out_time: new Date().toISOString(),
        })
        .eq("id", attendanceId);

      if (error) throw error;

      await feedback.success();
      Alert.alert("Succes", `${studentName} is naar huis gegaan`);
      fetchAttendances();
    } catch (error: any) {
      await feedback.error();
      Alert.alert("Fout", error.message || "Kon aanwezigheid niet updaten");
    }
  };

  const filteredCourses: CourseWithCampus[] = (courses || []).filter(
    (course) => {
      const query = searchQuery.toLowerCase();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const courseDate = new Date(course.date);
      courseDate.setHours(0, 0, 0, 0);

      const isUpcoming = courseDate > today;

      // Filter by date - skip if showAllDates is true
      if (!showAllDates) {
        const filterDate = selectedDate || viewDate;
        const filterDateNormalized = new Date(filterDate);
        filterDateNormalized.setHours(0, 0, 0, 0);

        if (courseDate.getTime() !== filterDateNormalized.getTime())
          return false;
      }

      // Filter by status
      if (filterStatus === "present") {
        const attendance = attendances?.find(
          (a) =>
            a.user_id === user?.id &&
            a.date === course.date &&
            a.course_id === course.id
        );
        if (!attendance || attendance.is_present !== true) return false;
      }
      if (filterStatus === "absent") {
        if (isUpcoming) return false;
        const attendance = attendances?.find(
          (a) =>
            a.user_id === user?.id &&
            a.date === course.date &&
            a.course_id === course.id
        );
        if (!attendance || attendance.is_present === true) return false;
      }

      // Filter by search query
      if (!searchQuery.trim()) return true;

      return (
        course.course_name.toLowerCase().includes(query) ||
        course.classroom.toLowerCase().includes(query)
      );
    }
  );

  const getCourseStatus = (course: CourseWithCampus) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const courseDate = new Date(course.date);
    courseDate.setHours(0, 0, 0, 0);

    const isUpcoming = courseDate > today;

    if (isUpcoming) return "upcoming";

    if (user?.role === "student") {
      const attendance = attendances?.find(
        (a) =>
          a.user_id === user?.id &&
          a.date === course.date &&
          a.course_id === course.id
      );
      if (attendance) {
        return attendance.is_present ? "present" : "absent";
      }
      return null;
    }

    return "upcoming";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = [
      "Maandag",
      "Dinsdag",
      "Woensdag",
      "Donderdag",
      "Vrijdag",
      "Zaterdag",
      "Zondag",
    ];
    const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
    const dayName = days[dayIndex];
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${dayName} ${day}/${month}/${year}`;
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      setViewDate(date);
      setShowAllDates(false); // Disable "All" when selecting specific date
    }
  };

  const clearDateFilter = () => {
    setSelectedDate(null);
    setViewDate(new Date());
    setShowAllDates(false);
  };

  const getAvailableDates = (): Date[] => {
    if (!courses) return [];

    const uniqueDates = Array.from(
      new Set(
        courses.map((c) => {
          const d = new Date(c.date);
          d.setHours(0, 0, 0, 0);
          return d.getTime();
        })
      )
    ).map((timestamp) => new Date(timestamp));

    return uniqueDates.sort((a, b) => a.getTime() - b.getTime());
  };

  const goToPreviousDay = () => {
    const availableDates = getAvailableDates();
    if (availableDates.length === 0) return;

    const currentDate = selectedDate || viewDate;
    const currentTime = new Date(currentDate).setHours(0, 0, 0, 0);

    const previousDates = availableDates.filter(
      (d) => d.getTime() < currentTime
    );
    if (previousDates.length > 0) {
      const previousDate = previousDates[previousDates.length - 1];
      setViewDate(previousDate);
      setSelectedDate(null);
      setShowAllDates(false);
    }
  };

  const goToNextDay = () => {
    const availableDates = getAvailableDates();
    if (availableDates.length === 0) return;

    const currentDate = selectedDate || viewDate;
    const currentTime = new Date(currentDate).setHours(0, 0, 0, 0);

    const nextDates = availableDates.filter((d) => d.getTime() > currentTime);
    if (nextDates.length > 0) {
      const nextDate = nextDates[0];
      setViewDate(nextDate);
      setSelectedDate(null);
      setShowAllDates(false);
    }
  };

  const isAtFirstDate = (): boolean => {
    const availableDates = getAvailableDates();
    if (availableDates.length === 0) return true;

    const currentDate = selectedDate || viewDate;
    const currentTime = new Date(currentDate).setHours(0, 0, 0, 0);
    const firstTime = availableDates[0].getTime();

    return currentTime <= firstTime;
  };

  const isAtLastDate = (): boolean => {
    const availableDates = getAvailableDates();
    if (availableDates.length === 0) return true;

    const currentDate = selectedDate || viewDate;
    const currentTime = new Date(currentDate).setHours(0, 0, 0, 0);
    const lastTime = availableDates[availableDates.length - 1].getTime();

    return currentTime >= lastTime;
  };

  // Toggle "All" filter
  const toggleShowAll = () => {
    setShowAllDates(!showAllDates);
  };

  const getStatusCounts = () => {
    if (!courses) return { present: 0, absent: 0, upcoming: 0, total: 0 };
    const present = courses.filter(
      (c) => getCourseStatus(c) === "present"
    ).length;
    const absent = courses.filter(
      (c) => getCourseStatus(c) === "absent"
    ).length;
    const upcoming = courses.length; // Toon alle courses onder "Binnenkort"
    return { present, absent, upcoming, total: courses.length };
  };

  const statusCounts = getStatusCounts();

  if (error) {
    return (
      <AnimatedTabView>
        <DefaultView>
          <ErrorMessage error={error} />
        </DefaultView>
      </AnimatedTabView>
    );
  }

  // For students
  if (user?.role === "student") {
    if (!courses || !attendances) {
      return (
        <AnimatedTabView>
          <DefaultView>
            {Array.from({ length: 5 }).map((_, i) => (
              <AttendanceCardSkeleton key={i} />
            ))}
          </DefaultView>
        </AnimatedTabView>
      );
    }

    if (courses.length === 0) {
      return (
        <AnimatedTabView>
          <EmptyView
            title="Geen Lessen"
            description="Er zijn geen lessen beschikbaar."
            icon="folder"
          />
        </AnimatedTabView>
      );
    }
  }

  // For docents
  if (user?.role === "docent") {
    if (!attendances) {
      return (
        <AnimatedTabView>
          <DefaultView>
            <LoadingIndicator />
          </DefaultView>
        </AnimatedTabView>
      );
    }

    // Filter attendances by date and status
    const filteredAttendances = attendances.filter((a) => {
      const query = searchQuery.toLowerCase();
      const studentName =
        `${a.profiles.first_name} ${a.profiles.last_name}`.toLowerCase();

      // Filter by date
      if (selectedDate) {
        const selected = new Date(selectedDate);
        selected.setHours(0, 0, 0, 0);
        const attendanceDate = new Date(a.date);
        attendanceDate.setHours(0, 0, 0, 0);
        if (attendanceDate.getTime() !== selected.getTime()) return false;
      }

      // Filter by status
      if (filterStatus === "present" && !a.is_present) return false;
      if (filterStatus === "absent" && a.is_present) return false;

      // Filter by course
      if (selectedCourse) {
        const courseName = a.courses?.course_name || a.course_name || "";
        if (courseName !== selectedCourse) return false;
      }

      // Filter by search query
      if (!searchQuery.trim()) return true;
      return (
        studentName.includes(query) ||
        (a.courses?.classroom &&
          a.courses.classroom.toLowerCase().includes(query)) ||
        (a.classroom && a.classroom.toLowerCase().includes(query)) ||
        (a.courses?.course_name &&
          a.courses.course_name.toLowerCase().includes(query)) ||
        (a.course_name && a.course_name.toLowerCase().includes(query))
      );
    });

    const presentCount = attendances.filter((a) => a.is_present).length;
    const absentCount = attendances.filter((a) => !a.is_present).length;
    const totalStudents = attendances.length;

    if (attendances.length === 0) {
      return (
        <AnimatedTabView>
          <EmptyView
            title="Geen Aanwezigheden"
            description="Er zijn nog geen studenten aanwezig geweest."
            icon="folder"
          />
        </AnimatedTabView>
      );
    }

    // Docent view: Show students with their locations and attendance status
    const buttonStyle = {
      backgroundColor: themeColors.card,
      borderColor: themeColors.border,
    };
    return (
      <AnimatedTabView>
        <DefaultView padding={false}>
          <View style={attandancesStyles.searchContainer}>
            <TextInput
              style={[
                attandancesStyles.searchInput,
                {
                  backgroundColor: themeColors.card,
                  color: themeColors.text,
                  borderColor: themeColors.border,
                },
              ]}
              placeholder="Zoek op naam, datum..."
              placeholderTextColor={themeColors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              keyboardAppearance={isDark ? "dark" : "light"}
            />
            <TouchableOpacity
              style={[attandancesStyles.calendarButton, buttonStyle]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons
                name="calendar-outline"
                size={24}
                color={
                  selectedDate
                    ? Colors.primary["500"]
                    : themeColors.textSecondary
                }
              />
            </TouchableOpacity>
            {selectedDate && (
              <TouchableOpacity
                style={[attandancesStyles.clearButton, buttonStyle]}
                onPress={clearDateFilter}
              >
                <Text
                  style={[
                    attandancesStyles.clearButtonText,
                    { color: themeColors.text },
                  ]}
                >
                  Wissen
                </Text>
              </TouchableOpacity>
            )}
          </View>
          {/* Course Filter for Docent */}
          <View style={attandancesStyles.courseFilterContainer}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={["All", ...ALLOWED_COURSES]}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const isActive =
                  (item === "All" && !selectedCourse) ||
                  item === selectedCourse;
                return (
                  <TouchableOpacity
                    style={[
                      attandancesStyles.courseFilterChip,
                      {
                        backgroundColor: themeColors.card,
                        borderColor: themeColors.border,
                      },
                      isActive
                        ? attandancesStyles.courseFilterChipActive
                        : !isDark && attandancesStyles.courseFilterChipInactive,
                    ]}
                    onPress={() =>
                      setSelectedCourse(item === "All" ? null : item)
                    }
                  >
                    <Text
                      style={[
                        attandancesStyles.courseFilterChipText,
                        isActive
                          ? attandancesStyles.courseFilterChipTextActive
                          : { color: themeColors.textSecondary },
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>

          <View style={attandancesStyles.filterContainer}>
            <TouchableOpacity
              style={[
                attandancesStyles.filterButton,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.border,
                },
                filterStatus === "all" && attandancesStyles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus("all")}
            >
              <Text
                style={[
                  attandancesStyles.filterButtonText,
                  filterStatus === "all"
                    ? attandancesStyles.filterButtonTextActive
                    : { color: themeColors.textSecondary },
                ]}
              >
                Alle ({totalStudents})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                attandancesStyles.filterButton,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.border,
                },
                filterStatus === "present" &&
                  attandancesStyles.filterButtonActive,
                filterStatus === "present" &&
                  attandancesStyles.filterButtonPresent,
              ]}
              onPress={() => setFilterStatus("present")}
            >
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={
                  filterStatus === "present"
                    ? Colors.white
                    : Colors.success["500"]
                }
              />
              <Text
                style={[
                  attandancesStyles.filterButtonText,
                  filterStatus === "present"
                    ? attandancesStyles.filterButtonTextActive
                    : { color: themeColors.textSecondary },
                ]}
              >
                Aanwezig ({presentCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                attandancesStyles.filterButton,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.border,
                },
                filterStatus === "absent" &&
                  attandancesStyles.filterButtonActive,
                filterStatus === "absent" &&
                  attandancesStyles.filterButtonAbsent,
              ]}
              onPress={() => setFilterStatus("absent")}
            >
              <Ionicons
                name="close-circle"
                size={16}
                color={
                  filterStatus === "absent" ? Colors.white : Colors.error["500"]
                }
              />
              <Text
                style={[
                  attandancesStyles.filterButtonText,
                  filterStatus === "absent"
                    ? attandancesStyles.filterButtonTextActive
                    : { color: themeColors.textSecondary },
                ]}
              >
                Afwezig ({absentCount})
              </Text>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          <FlatList
            data={filteredAttendances}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => (
              <AnimatedListItem index={index}>
                <View
                  style={[
                    attandancesStyles.studentCard,
                    item.is_present
                      ? attandancesStyles.studentCardPresent
                      : attandancesStyles.studentCardAbsent,
                    {
                      backgroundColor: themeColors.card,
                      borderColor: item.is_present
                        ? Colors.success["500"]
                        : Colors.error["500"],
                    },
                  ]}
                >
                  <View style={attandancesStyles.studentHeader}>
                    <View style={attandancesStyles.studentInfo}>
                      <Ionicons
                        name={
                          item.is_present ? "checkmark-circle" : "close-circle"
                        }
                        size={24}
                        color={
                          item.is_present
                            ? Colors.success["500"]
                            : Colors.error["500"]
                        }
                      />
                      <Text
                        style={[
                          attandancesStyles.studentName,
                          { color: themeColors.text },
                        ]}
                      >
                        {item.profiles.first_name} {item.profiles.last_name}
                      </Text>
                    </View>
                    {item.is_present && (
                      <TouchableOpacity
                        style={attandancesStyles.goneHomeButton}
                        onPress={() =>
                          handleMarkAsGoneHome(
                            item.id,
                            `${item.profiles.first_name} ${item.profiles.last_name}`
                          )
                        }
                      >
                        <Ionicons
                          name="home-outline"
                          size={20}
                          color={Colors.white}
                        />
                        <Text style={attandancesStyles.goneHomeText}>
                          Naar huis
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={attandancesStyles.studentDetails}>
                    <View style={attandancesStyles.detailRow}>
                      <Ionicons
                        name="book-outline"
                        size={16}
                        color={themeColors.textSecondary}
                      />
                      <Text
                        style={[
                          attandancesStyles.detailText,
                          { color: themeColors.textSecondary },
                        ]}
                      >
                        {(() => {
                          const courseName =
                            item.courses?.course_name || item.course_name;
                          return courseName && courseName.trim() !== ""
                            ? courseName
                            : "Vak onbekend";
                        })()}
                      </Text>
                    </View>
                    <View style={attandancesStyles.detailRow}>
                      <Ionicons
                        name="business-outline"
                        size={16}
                        color={themeColors.textSecondary}
                      />
                      <Text
                        style={[
                          attandancesStyles.detailText,
                          { color: themeColors.textSecondary },
                        ]}
                      >
                        {(() => {
                          const classroom =
                            item.courses?.classroom || item.classroom;
                          return classroom &&
                            classroom.trim() !== "" &&
                            classroom !== "NOT_NULLABLE"
                            ? classroom
                            : "Lokaal onbekend";
                        })()}
                      </Text>
                    </View>
                    <View style={attandancesStyles.detailRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={16}
                        color={themeColors.textSecondary}
                      />
                      <Text
                        style={[
                          attandancesStyles.detailText,
                          { color: themeColors.textSecondary },
                        ]}
                      >
                        {(() => {
                          const d = new Date(item.date);
                          const day = String(d.getDate()).padStart(2, "0");
                          const month = String(d.getMonth() + 1).padStart(
                            2,
                            "0"
                          );
                          const year = d.getFullYear();
                          return `${day}/${month}/${year}`;
                        })()}
                      </Text>
                    </View>
                  </View>
                </View>
              </AnimatedListItem>
            )}
          />
        </DefaultView>
      </AnimatedTabView>
    );
  }

  // Student view: Show courses with status
  return (
    <AnimatedTabView>
      <DefaultView padding={false}>
        <View style={attandancesStyles.searchContainer}>
          <TextInput
            style={[
              attandancesStyles.searchInput,
              {
                backgroundColor: themeColors.card,
                color: themeColors.text,
                borderColor: themeColors.border,
              },
            ]}
            placeholder="Zoek op vak, lokaal..."
            placeholderTextColor={themeColors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
          <TouchableOpacity
            style={attandancesStyles.calendarButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons
              name="calendar-outline"
              size={24}
              color={selectedDate ? Colors.primary["500"] : Colors.gray[600]}
            />
          </TouchableOpacity>
          {selectedDate && (
            <TouchableOpacity
              style={attandancesStyles.clearButton}
              onPress={clearDateFilter}
            >
              <Text style={attandancesStyles.clearButtonText}>Wissen</Text>
            </TouchableOpacity>
          )}
        </View>

        {!showAllDates && (
          <View
            style={[
              attandancesStyles.dayNavigationContainer,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                attandancesStyles.dayNavButton,
                isAtFirstDate() && attandancesStyles.dayNavButtonDisabled,
              ]}
              onPress={goToPreviousDay}
              disabled={isAtFirstDate()}
            >
              <Ionicons
                name="chevron-back"
                size={24}
                color={
                  isAtFirstDate() ? Colors.gray[300] : Colors.primary["500"]
                }
              />
              <Text
                style={[
                  attandancesStyles.dayNavButtonText,
                  isAtFirstDate() && attandancesStyles.dayNavButtonTextDisabled,
                ]}
              >
                Vorige
              </Text>
            </TouchableOpacity>

            <View style={attandancesStyles.currentDateDisplay}>
              <Text
                style={[
                  attandancesStyles.currentDateText,
                  { color: themeColors.text },
                ]}
              >
                {formatDate((selectedDate || viewDate).toISOString())}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                attandancesStyles.dayNavButton,
                isAtLastDate() && attandancesStyles.dayNavButtonDisabled,
              ]}
              onPress={goToNextDay}
              disabled={isAtLastDate()}
            >
              <Text
                style={[
                  attandancesStyles.dayNavButtonText,
                  isAtLastDate() && attandancesStyles.dayNavButtonTextDisabled,
                ]}
              >
                Volgende
              </Text>
              <Ionicons
                name="chevron-forward"
                size={24}
                color={
                  isAtLastDate() ? Colors.gray[300] : Colors.primary["500"]
                }
              />
            </TouchableOpacity>
          </View>
        )}

        <View style={attandancesStyles.filterContainer}>
          <TouchableOpacity
            style={[
              attandancesStyles.filterButton,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
              showAllDates && attandancesStyles.filterButtonActive,
            ]}
            onPress={toggleShowAll}
          >
            <Text
              style={[
                attandancesStyles.filterButtonText,
                { color: themeColors.textTertiary },
                showAllDates && attandancesStyles.filterButtonTextActive,
              ]}
            >
              Alle ({statusCounts.total})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              attandancesStyles.filterButton,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
              filterStatus === "present" &&
                attandancesStyles.filterButtonActive,
              filterStatus === "present" &&
                attandancesStyles.filterButtonPresent,
            ]}
            onPress={() => setFilterStatus("present")}
          >
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={
                filterStatus === "present"
                  ? Colors.white
                  : Colors.success["500"]
              }
            />
            <Text
              style={[
                attandancesStyles.filterButtonText,
                { color: themeColors.textTertiary },
                filterStatus === "present" &&
                  attandancesStyles.filterButtonTextActive,
              ]}
            >
              Aanwezig ({statusCounts.present})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              attandancesStyles.filterButton,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
              filterStatus === "absent" && attandancesStyles.filterButtonActive,
              filterStatus === "absent" && attandancesStyles.filterButtonAbsent,
            ]}
            onPress={() => setFilterStatus("absent")}
          >
            <Ionicons
              name="close-circle"
              size={16}
              color={
                filterStatus === "absent" ? Colors.white : Colors.error["500"]
              }
            />
            <Text
              style={[
                attandancesStyles.filterButtonText,
                { color: themeColors.textTertiary },
                filterStatus === "absent" &&
                  attandancesStyles.filterButtonTextActive,
              ]}
            >
              Afwezig ({statusCounts.absent})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              attandancesStyles.filterButton,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
              filterStatus === "upcoming" &&
                attandancesStyles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus("upcoming")}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={
                filterStatus === "upcoming" ? Colors.white : Colors.gray[500]
              }
            />
            <Text
              style={[
                attandancesStyles.filterButtonText,
                { color: themeColors.textTertiary },
                filterStatus === "upcoming" &&
                  attandancesStyles.filterButtonTextActive,
              ]}
            >
              Binnenkort ({statusCounts.upcoming})
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate || new Date()}
            mode="date"
            display="default"
            onChange={handleDateChange}
            themeVariant={isDark ? "dark" : "light"}
            accentColor="#F58732"
            textColor={isDark ? "#ffffff" : "#000000"}
          />
        )}

        <FlatList
          data={filteredCourses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({
            item,
            index,
          }: {
            item: CourseWithCampus;
            index: number;
          }) => {
            const status = getCourseStatus(item);
            const cardStyles: ViewStyle[] = [attandancesStyles.courseCard];
            let statusIcon: any = "time-outline";
            let statusColor = Colors.gray[400];

            if (status === "present") {
              cardStyles.push(attandancesStyles.courseCardPresent as ViewStyle);
              statusIcon = "checkmark-circle";
              statusColor = Colors.success["500"];
            } else if (status === "absent") {
              cardStyles.push(attandancesStyles.courseCardAbsent as ViewStyle);
              statusIcon = "close-circle";
              statusColor = Colors.error["500"];
            } else {
              cardStyles.push(
                attandancesStyles.courseCardUpcoming as ViewStyle
              );
            }

            // Compact view for students
            return (
              <AnimatedListItem index={index}>
                <TouchableOpacity
                  style={[
                    cardStyles,
                    attandancesStyles.compactCourseCard,
                    {
                      backgroundColor: themeColors.card,
                      borderColor: themeColors.border,
                    },
                  ]}
                  onPress={() => router.push(`/(app)/attendances/${item.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={attandancesStyles.compactCourseCardLeft}>
                    <Ionicons
                      name={statusIcon}
                      size={24}
                      color={statusColor}
                      style={attandancesStyles.compactCourseIcon}
                    />
                    <View>
                      <Text
                        style={[
                          attandancesStyles.compactCourseName,
                          { color: themeColors.text },
                        ]}
                      >
                        {item.course_name}
                      </Text>
                      <Text
                        style={[
                          attandancesStyles.compactCourseDate,
                          { color: themeColors.textSecondary },
                        ]}
                      >
                        {formatDate(item.date)}
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Colors.gray[400]}
                  />
                </TouchableOpacity>
              </AnimatedListItem>
            );
          }}
        />
      </DefaultView>
    </AnimatedTabView>
  );
};

export default AttendancesLayout;
