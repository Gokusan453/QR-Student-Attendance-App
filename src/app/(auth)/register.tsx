import { useTheme } from "@/src/context/ThemeContext";
import { getThemeColors } from "@/src/style/theme";
import { registerUser } from "@core/modules/auth/api.auth";
import ErrorMessage from "@design/Alert/ErrorMessage";
import Button from "@design/Button/Button";
import Logo from "@design/Logo/Logo";
import ThemedText from "@design/Typography/ThemedText";
import { translateError, validateRegister } from "@functional/auth/authValidation";
import useAuth from "@functional/auth/useAuth";
import { authStyles } from "@style/auth.styling";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

const Register = () => {
  const router = useRouter();
  const { login } = useAuth();
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);

    const validationError = validateRegister(
      email,
      password,
      confirmPassword,
      firstName,
      lastName
    );
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    try {
      await registerUser({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      });

      await login({ email, password });
      router.replace("/(app)/(tabs)/qrs");
    } catch (err) {
      setError(translateError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = [
    authStyles.input, 
    { 
      backgroundColor: themeColors.card, 
      color: themeColors.text, 
      borderColor: themeColors.border 
    }
  ];

  return (
    <View style={[authStyles.screen, { backgroundColor: themeColors.background }]}>
      <View style={authStyles.hero}>
        <Logo style={authStyles.logo} />
      </View>

      <View style={authStyles.form}>
        <ThemedText type="title" style={[authStyles.title, { color: themeColors.text }]}>
          Registreren
        </ThemedText>
        <View style={authStyles.field}>
          <TextInput
            style={inputStyle}
            placeholder="Voornaam"
            placeholderTextColor={themeColors.textTertiary}
            value={firstName}
            onChangeText={setFirstName}
            editable={!isLoading}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
        </View>

        <View style={authStyles.field}>
          <TextInput
            style={inputStyle}
            placeholder="Achternaam"
            placeholderTextColor={themeColors.textTertiary}
            value={lastName}
            onChangeText={setLastName}
            editable={!isLoading}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
        </View>

        <View style={authStyles.field}>
          <TextInput
            style={inputStyle}
            placeholder="E-mail"
            placeholderTextColor={themeColors.textTertiary}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
            editable={!isLoading}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
        </View>

        <View style={authStyles.field}>
          <TextInput
            style={inputStyle}
            placeholder="Wachtwoord"
            placeholderTextColor={themeColors.textTertiary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!isLoading}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
        </View>

        <View style={authStyles.field}>
          <TextInput
            style={inputStyle}
            placeholder="Bevestig wachtwoord"
            placeholderTextColor={themeColors.textTertiary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            editable={!isLoading}
            keyboardAppearance={isDark ? "dark" : "light"}
          />
        </View>

        <ErrorMessage error={error} />

        <Button
          style={authStyles.button}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? "Account aan het maken..." : "Registreren"}
        </Button>
      </View>

      <View style={authStyles.footer}>
        <Text style={[authStyles.footerText, { color: themeColors.textSecondary }]}>
          Al een account?{" "}
          <Link href="/(auth)/login" style={authStyles.footerLink}>
            Inloggen
          </Link>
        </Text>
      </View>
    </View>
  );
};

export default Register;
