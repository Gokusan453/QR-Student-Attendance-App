import { useTheme } from "@/src/context/ThemeContext";
import { getThemeColors } from "@/src/style/theme";
import ErrorMessage from "@design/Alert/ErrorMessage";
import Button from "@design/Button/Button";
import Logo from "@design/Logo/Logo";
import ThemedText from "@design/Typography/ThemedText";
import { translateError, validateLogin } from "@functional/auth/authValidation";
import useAuth from "@functional/auth/useAuth";
import { authStyles } from "@style/auth.styling";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

const Login = () => {
  const router = useRouter();
  const { login } = useAuth();
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);

    const validationError = validateLogin(email, password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    try {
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
          Inloggen
        </ThemedText>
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

        <ErrorMessage error={error} />

        <Button
          style={authStyles.button}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? "Bezig met inloggen..." : "Inloggen"}
        </Button>
      </View>

      <View style={authStyles.footer}>
        <Text style={[authStyles.footerText, { color: themeColors.textSecondary }]}>
          Nog geen account?{" "}
          <Link href="/(auth)/register" style={authStyles.footerLink}>
            Registreren
          </Link>
        </Text>
      </View>
    </View>
  );
};

export default Login;
