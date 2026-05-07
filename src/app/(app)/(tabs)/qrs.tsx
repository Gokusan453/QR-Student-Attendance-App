import { useTheme } from "@/src/context/ThemeContext";
import { qrStyles } from "@/src/style/qr.styling";
import { getThemeColors } from "@/src/style/theme";
import { autoCheckoutExpiredAttendances } from "@core/modules/attendances/api.attendances";
import { getAllCampuses } from "@core/modules/campuses/api.campuses";
import { getCurrentCourse } from "@core/modules/courses/api.courses";
import { API } from "@core/network/supabase/api";
import {
  findNearestCampus,
  verifyLocationProximity,
} from "@core/utils/location";
import ConfettiAnimation from "@design/Animation/ConfettiAnimation";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import AnimatedQRCode from "@design/QR/AnimatedQRCode";
import AnimatedTabView from "@design/View/AnimatedTabView";
import CenteredView from "@design/View/CenteredView";
import DefaultView from "@design/View/DefaultView";
import useUser from "@functional/auth/useUser";
import { useFeedback } from "@functional/feedback/useFeedback";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Text, View } from "react-native";

// Tijdconstanten (in milliseconden)
const QR_REFRESH_INTERVAL = 10 * 1000; // 10 seconden - hoe vaak de QR-code van de student wordt vernieuwd
const QR_EXPIRY_TIME = 10 * 1000; // 10 seconden - hoe lang de QR-code geldig is
const SCAN_TIMEOUT = 2 * 1000; // 2 seconden - wachttijd voordat opnieuw kan worden gescand
const AUTO_CHECKOUT_INTERVAL = 60 * 1000; // 1 minuut - hoe vaak we checken op verlopen lessen

const QrLayout = () => {
  const user = useUser();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );
  const locationRef = useRef<Location.LocationObject | null>(null);
  const feedback = useFeedback();
  const [qrHash, setQrHash] = useState<string>("");
  const [countdown, setCountdown] = useState<number>(
    QR_REFRESH_INTERVAL / 1000
  );
  const lastScannedRef = useRef<string>(""); // Laatste gescande QR hash voor duplicate preventie
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // GPS locatie ophalen bij opstarten
    const requestLocationPermission = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        try {
          locationRef.current = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
        } catch (e) {
          // Negeer fout - gebruik laatste bekende locatie
        }
      }
    };
    requestLocationPermission();
  }, []);

  // Auto-checkout studenten wanneer hun les eindigt
  useEffect(() => {
    const checkAndAutoCheckout = async () => {
      try {
        await autoCheckoutExpiredAttendances();
      } catch (error) {
        console.error("Auto checkout failed:", error);
      }
    };

    // Check meteen bij laden
    checkAndAutoCheckout();

    // Check elke minuut
    const interval = setInterval(checkAndAutoCheckout, AUTO_CHECKOUT_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const resolveLocationLabel = useCallback(async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      locationRef.current = location;
    } catch (e) {
      // fallback to last known location
    }
    if (!locationRef.current) return "Onbekende campus";
    const { latitude, longitude } = locationRef.current.coords;
    return `Campus (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
  }, []);

  // Genereer unieke QR code hash: gebruikerId_timestamp
  const generateQRHash = useCallback(() => {
    if (!user) return;
    const timestamp = Date.now();
    const hash = `${user.id}_${timestamp}`;
    setQrHash(hash);
    setCountdown(QR_REFRESH_INTERVAL / 1000); // Reset countdown
  }, [user?.id]);

  useEffect(() => {
    if (user?.role === "student") {
      generateQRHash();
      // Automatisch de QR-code vernieuwen elke 10 seconden
      const interval = setInterval(generateQRHash, QR_REFRESH_INTERVAL);
      return () => clearInterval(interval);
    }
  }, [user?.role, user?.id, generateQRHash]);

  // Countdown timer die elke seconde update
  useEffect(() => {
    if (user?.role === "student") {
      const timer = setInterval(() => {
        setCountdown((prev) =>
          prev > 0 ? prev - 1 : QR_REFRESH_INTERVAL / 1000
        );
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [user?.role]);

  if (!user) {
    return (
      <AnimatedTabView>
        <DefaultView>
          <LoadingIndicator />
        </DefaultView>
      </AnimatedTabView>
    );
  }

  if (user.role === "student") {
    return (
      <AnimatedTabView>
        <CenteredView>
          <Text style={[qrStyles.title, { color: themeColors.text }]}>
            Jouw QR-code
          </Text>
          <AnimatedQRCode
            value={qrHash || user.id}
            size={250}
            refreshInterval={QR_REFRESH_INTERVAL}
          />
          <Text
            style={[qrStyles.description, { color: themeColors.textSecondary }]}
          >
            Toon deze code aan je docent om in te checken.
          </Text>
          <Text
            style={[qrStyles.description, { color: themeColors.textSecondary }]}
          >
            Code vernieuwt over {countdown} seconden
          </Text>
        </CenteredView>
      </AnimatedTabView>
    );
  }

  if (user.role === "docent") {
    if (!permission) {
      // Camera permissions are still loading
      return (
        <AnimatedTabView>
          <DefaultView>
            <LoadingIndicator />
          </DefaultView>
        </AnimatedTabView>
      );
    }

    if (!permission.granted) {
      return (
        <AnimatedTabView>
          <CenteredView>
            <Text style={qrStyles.message}>
              We hebben toestemming nodig om de camera te gebruiken
            </Text>
            <Button onPress={requestPermission} title="geef toestemming" />
          </CenteredView>
        </AnimatedTabView>
      );
    }

    const handleBarCodeScanned = async ({ data }: { data: string }) => {
      if (scanned || !data) return;

      // Voorkom dezelfde QR code meerdere keren scannen
      if (lastScannedRef.current === data) {
        return;
      }

      setScanned(true);
      lastScannedRef.current = data;

      try {
        // Parse QR code data: userId_timestamp formaat
        const parts = data.split("_");
        let studentId: string;
        let qrTimestamp: number | null = null;
        const qrHash = data; // Volledige hash voor tracking

        if (parts.length === 2) {
          studentId = parts[0];
          qrTimestamp = parseInt(parts[1], 10);

          // Controleer of QR-code niet verlopen is (ouder dan 10 seconden)
          const currentTime = Date.now();
          const qrAge = currentTime - qrTimestamp;
          if (qrAge > QR_EXPIRY_TIME) {
            setMessageType("error");
            setMessage("QR-code verlopen. Student moet de code vernieuwen.");
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }
        } else {
          studentId = data;
        }

        // Controleer of student bestaat in database
        const { data: studentProfile, error: profileError } = await API.from(
          "profiles"
        )
          .select("id, role, first_name, last_name")
          .eq("id", studentId)
          .eq("role", "student")
          .single();

        if (profileError || !studentProfile) {
          setMessageType("error");
          setMessage("Ongeldige QR-code of student niet gevonden!");
          await feedback.error();
          setTimeout(() => setScanned(false), SCAN_TIMEOUT);
          return;
        }

        // Haal huidige actieve les op
        const currentCourse = await getCurrentCourse();

        if (!currentCourse) {
          setMessageType("error");
          setMessage("Geen actieve les op dit moment!");
          await feedback.error();
          setTimeout(() => setScanned(false), SCAN_TIMEOUT);
          return;
        }

        const today = new Date().toISOString().split("T")[0];

        // Check of student al aanwezig is voor DEZE specifieke les
        const { data: existingAttendance } = await API.from("attendances")
          .select("id, is_present")
          .eq("user_id", studentId)
          .eq("date", today)
          .eq("course_id", currentCourse.id)
          .maybeSingle();

        if (existingAttendance && existingAttendance.is_present) {
          setMessageType("error");
          setMessage("Student is al ingecheckt voor deze les!");
          await feedback.error();
          setTimeout(() => setScanned(false), SCAN_TIMEOUT);
          return;
        }

        // Controleer of deze specifieke QR-code al gebruikt is (screenshot prevention)
        const { data: existingHashUsage } = await API.from("attendances")
          .select("id")
          .eq("hash", qrHash)
          .eq("date", today)
          .maybeSingle();

        if (existingHashUsage) {
          setMessageType("error");
          setMessage("Deze QR-code is al gebruikt!");
          await feedback.error();
          setTimeout(() => setScanned(false), SCAN_TIMEOUT);
          return;
        }

        // Als er een record bestaat maar student is absent, update het
        if (existingAttendance && !existingAttendance.is_present) {
          if (!locationRef.current?.coords) {
            setMessageType("error");
            setMessage(
              "GPS locatie niet beschikbaar. Zorg dat locatieservices aanstaan."
            );
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const userLat = locationRef.current.coords.latitude;
          const userLon = locationRef.current.coords.longitude;

          // Haal alle campussen op en vind de dichtstbijzijnde
          const campuses = await getAllCampuses();
          const nearestCampus = findNearestCampus(userLat, userLon, campuses);
          if (!nearestCampus?.latitude || !nearestCampus?.longitude) {
            setMessageType("error");
            setMessage("Kon dichtstbijzijnde campus niet bepalen.");
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const campusLat = nearestCampus.latitude;
          const campusLon = nearestCampus.longitude;

          const locationCheck = verifyLocationProximity(
            userLat,
            userLon,
            campusLat,
            campusLon,
            1000
          );

          if (!locationCheck.isValid) {
            setMessageType("error");
            setMessage(
              `Je bent ${locationCheck.distance}m van de campus. Je moet binnen 1km zijn om in te checken.`
            );
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const { error } = await API.from("attendances")
            .update({
              is_present: true,
              check_in_time: new Date().toISOString(),
              hash: qrHash,
              latitude: userLat,
              longitude: userLon,
              location_accuracy: locationRef.current.coords.accuracy || null,
            })
            .eq("user_id", studentId)
            .eq("date", today);

          if (error) throw error;

          setMessageType("success");
          setMessage(
            `${studentProfile.first_name} ${studentProfile.last_name} aanwezig gemarkeerd!`
          );
          setShowConfetti(true);
          await feedback.success();
          setTimeout(() => {
            setScanned(false);
            setShowConfetti(false);
          }, SCAN_TIMEOUT);
          return;
        }

        // Als er helemaal geen record is, maak een nieuwe aan
        if (!existingAttendance) {
          // Controleer of gebruiker GPS locatie heeft
          if (!locationRef.current?.coords) {
            setMessageType("error");
            setMessage(
              "GPS locatie niet beschikbaar. Zorg dat locatieservices aanstaan."
            );
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const userLat = locationRef.current.coords.latitude;
          const userLon = locationRef.current.coords.longitude;

          // Haal alle campussen op en vind de dichtstbijzijnde
          const campuses = await getAllCampuses();
          if (campuses.length === 0) {
            setMessageType("error");
            setMessage("Geen campussen beschikbaar.");
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const nearestCampus = findNearestCampus(userLat, userLon, campuses);
          if (!nearestCampus?.latitude || !nearestCampus?.longitude) {
            setMessageType("error");
            setMessage("Kon dichtstbijzijnde campus niet bepalen.");
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const campusId = nearestCampus.id;
          const campusLat = nearestCampus.latitude;
          const campusLon = nearestCampus.longitude;

          // Verificeer of gebruiker binnen 1 kilometer van campus is
          const locationCheck = verifyLocationProximity(
            userLat,
            userLon,
            campusLat,
            campusLon,
            1000 // 1 kilometer straal
          );

          if (!locationCheck.isValid) {
            setMessageType("error");
            setMessage(
              `Je bent ${locationCheck.distance}m van de campus. Je moet binnen 1km zijn om in te checken.`
            );
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          const { error: insertError } = await API.from("attendances").insert({
            user_id: studentId,
            date: today,
            campus_id: campusId,
            course_id: currentCourse.id,
            course_name: currentCourse.course_name,
            classroom: currentCourse.classroom,
            lesson_type: currentCourse.lesson_type || "live@campus",
            is_present: true,
            hash: qrHash,
            qr_code_expires_at: new Date().toISOString(),
            check_in_time: new Date().toISOString(),
            latitude: userLat,
            longitude: userLon,
            location_accuracy: locationRef.current.coords.accuracy || null,
          });

          if (insertError) {
            setMessageType("error");
            setMessage(
              "Kon aanwezigheid niet aanmaken: " + insertError.message
            );
            await feedback.error();
            setTimeout(() => setScanned(false), SCAN_TIMEOUT);
            return;
          }

          setMessageType("success");
          setMessage(
            `${studentProfile.first_name} ${studentProfile.last_name} aanwezig gemarkeerd!`
          );
          setShowConfetti(true);
          await feedback.success();
          setTimeout(() => {
            setScanned(false);
            setShowConfetti(false);
          }, SCAN_TIMEOUT);
          return;
        }
      } catch (error: any) {
        setMessageType("error");
        setMessage(error.message || "Kon aanwezigheid niet markeren");
        await feedback.error();
        setTimeout(() => setScanned(false), SCAN_TIMEOUT);
      }
    };

    return (
      <AnimatedTabView>
        <View style={qrStyles.container}>
          <CameraView
            style={qrStyles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          />
          <View style={qrStyles.overlay}>
            <Text style={qrStyles.overlayText}>
              Scan de QR-code van de student
            </Text>
            {message && (
              <View style={qrStyles.messageBox}>
                <Text style={qrStyles.messageText}>{message}</Text>
              </View>
            )}
          </View>
          <ConfettiAnimation
            show={showConfetti}
            onComplete={() => setShowConfetti(false)}
          />
          {scanned && (
            <View style={qrStyles.scanAgainButton}>
              <Button
                title="Tik om opnieuw te scannen"
                onPress={() => {
                  setScanned(false);
                  lastScannedRef.current = "";
                }}
              />
            </View>
          )}
        </View>
      </AnimatedTabView>
    );
  }

  return null;
};

export default QrLayout;
