import { Colors } from "@/constants/colors";
import { Spacing } from "@/constants/spacing";
import { RecoveryPasswordForm } from "@/modules/auth/components/recovery-password-form";
import { useRouter } from "expo-router";
import React from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function RecoveryPasswordScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.content}>
          <View style={styles.topSection}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backButtonText}>← Volver</Text>
            </TouchableOpacity>

            <View style={styles.avatarContainer}>
              <View style={styles.avatar} />
            </View>

            <View style={styles.tabContainer}>
              <View style={styles.tab}>
                <Text style={styles.tabTextActive}>Recuperar contraseña</Text>
              </View>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <RecoveryPasswordForm />
          </View>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    flex: 1,
  },
  topSection: {
    backgroundColor: Colors.light.white,
    paddingHorizontal: Spacing["xl"],
    paddingTop: Spacing["4xl"],
  },
  backButton: {
    marginBottom: Spacing.lg,
  },
  backButtonText: {
    color: Colors.light.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  bottomSection: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: Colors.light.gray.secondary,
    paddingHorizontal: Spacing["3xl"],
    paddingTop: Spacing["2xl"],
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#EEE",
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: Colors.light.gray.primary,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
    borderBottomWidth: 3,
    borderColor: Colors.light.primary,
  },
  tabTextActive: {
    color: Colors.light.primary,
    fontWeight: "bold",
    fontSize: 16,
  },
});
