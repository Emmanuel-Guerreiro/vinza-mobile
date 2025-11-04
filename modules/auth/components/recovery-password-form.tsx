import { Colors } from "@/constants/colors";
import { ROUTES } from "@/constants/routes";
import { BorderRadius, Spacing } from "@/constants/spacing";
import { recoveryPassword, resetPasswordWithCode } from "@/modules/auth/api";
import {
  RecoveryPasswordSchema,
  ResetPasswordSchema,
} from "@/modules/auth/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { OtpInput } from "react-native-otp-entry";
import { Toast } from "toastify-react-native";
import { z } from "zod";

type RecoveryStep = "email" | "otp" | "password";

interface EmailFormData {
  email: string;
}

interface PasswordFormData {
  password: string;
  confirmPassword: string;
}

export const RecoveryPasswordForm: React.FC = () => {
  const router = useRouter();
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(RecoveryPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(
      z
        .object({
          password: ResetPasswordSchema.shape.password,
          confirmPassword: ResetPasswordSchema.shape.password,
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: "Las contraseñas no coinciden",
          path: ["confirmPassword"],
        }),
    ),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const handleEmailSubmit = async (data: EmailFormData) => {
    setIsSubmitting(true);
    try {
      await recoveryPassword(data);
      setEmail(data.email);
      setStep("otp");
      Toast.show({
        type: "success",
        text1: "Código enviado",
        text2: "Revisa tu email para el código OTP",
      });
    } catch (error) {
      console.error(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo enviar el código. Intenta nuevamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOTPSubmit = () => {
    if (!otp || otp.length < 6) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Por favor ingresa el código completo",
      });
      return;
    }
    setStep("password");
  };

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    setIsSubmitting(true);
    try {
      await resetPasswordWithCode({
        code: otp,
        password: data.password,
      });
      Toast.show({
        type: "success",
        text1: "Contraseña cambiada",
        text2: "Tu contraseña ha sido actualizada exitosamente",
      });
      router.replace(ROUTES["LOGIN"]);
    } catch (error) {
      console.error(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo cambiar la contraseña. Verifica el código.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderEmailStep = () => (
    <View style={styles.form}>
      <Text style={styles.label}>Correo electrónico</Text>
      <Controller
        control={emailForm.control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.input,
              emailForm.formState.errors.email && styles.inputError,
            ]}
            placeholder="example@gmail.com"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={Colors.light.text.secondary}
            editable={!isSubmitting}
          />
        )}
      />
      {emailForm.formState.errors.email && (
        <Text style={styles.errorText}>
          {emailForm.formState.errors.email.message}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.submitButton,
          isSubmitting && styles.submitButtonDisabled,
        ]}
        onPress={emailForm.handleSubmit(handleEmailSubmit)}
        disabled={isSubmitting}
      >
        <Text style={styles.submitButtonText}>
          {isSubmitting ? "Enviando..." : "Confirmar"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderOTPStep = () => (
    <View style={styles.form}>
      <Text style={styles.subtitle}>
        Escribe el código que te enviamos a{"\n"}
        <Text style={styles.email}>{email}</Text>
      </Text>

      <View style={styles.otpContainer}>
        <OtpInput
          numberOfDigits={6}
          focusColor={Colors.light.primary}
          autoFocus={true}
          onTextChange={(value) => {
            setOtp(value);
          }}
          onFilled={(value) => {
            setOtp(value);
          }}
          type="alphanumeric"
          theme={{
            containerStyle: {
              marginVertical: Spacing.xl,
              width: "100%",
              flexDirection: "row",
              justifyContent: "space-between",
            },
            pinCodeContainerStyle: {
              borderWidth: 1,
              borderColor: Colors.light.text.secondary,
              borderRadius: BorderRadius.md,
              width: 45,
              height: 55,
              backgroundColor: "#fff",
              justifyContent: "center",
              alignItems: "center",
              borderStyle: "dashed",
            },
            pinCodeTextStyle: {
              fontSize: 20,
              color: Colors.light.text.primary,
              fontWeight: "bold",
            },
            focusedPinCodeContainerStyle: {
              borderColor: Colors.light.primary,
              borderWidth: 2,
            },
          }}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          isSubmitting && styles.submitButtonDisabled,
        ]}
        onPress={handleOTPSubmit}
        disabled={isSubmitting || !otp || otp.length < 6}
      >
        <Text style={styles.submitButtonText}>Validar código</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPasswordStep = () => (
    <View style={styles.form}>
      <Text style={styles.label}>Contraseña nueva</Text>
      <Controller
        control={passwordForm.control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.input,
              passwordForm.formState.errors.password && styles.inputError,
            ]}
            placeholder="********"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            secureTextEntry
            placeholderTextColor={Colors.light.text.secondary}
            editable={!isSubmitting}
          />
        )}
      />
      {passwordForm.formState.errors.password && (
        <Text style={styles.errorText}>
          {passwordForm.formState.errors.password.message}
        </Text>
      )}

      <Text style={[styles.label, { marginTop: Spacing.lg }]}>
        Confirmar contraseña
      </Text>
      <Controller
        control={passwordForm.control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.input,
              passwordForm.formState.errors.confirmPassword &&
                styles.inputError,
            ]}
            placeholder="********"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            secureTextEntry
            placeholderTextColor={Colors.light.text.secondary}
            editable={!isSubmitting}
          />
        )}
      />
      {passwordForm.formState.errors.confirmPassword && (
        <Text style={styles.errorText}>
          {passwordForm.formState.errors.confirmPassword.message}
        </Text>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setStep("otp")}
        disabled={isSubmitting}
      >
        <Text style={styles.backButtonText}>← Volver al código</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.submitButton,
          isSubmitting && styles.submitButtonDisabled,
        ]}
        onPress={passwordForm.handleSubmit(handlePasswordSubmit)}
        disabled={isSubmitting}
      >
        <Text style={styles.submitButtonText}>
          {isSubmitting ? "Cambiando..." : "Cambiar contraseña"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {step === "email" && renderEmailStep()}
      {step === "otp" && renderOTPStep()}
      {step === "password" && renderPasswordStep()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    marginTop: Spacing.xl,
  },
  label: {
    color: Colors.light.text.secondary,
    fontSize: 14,
    marginBottom: Spacing.sm,
  },
  input: {
    borderBottomWidth: 1,
    borderColor: Colors.light.text.secondary,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.light.text.primary,
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  backButton: {
    marginTop: Spacing.md,
    alignSelf: "flex-start",
  },
  backButtonText: {
    color: Colors.light.primary,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.xl,
    alignItems: "center",
    marginTop: Spacing["3xl"],
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: Colors.light.background,
    fontWeight: "bold",
    fontSize: 18,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.light.text.secondary,
    marginBottom: Spacing.xl,
    textAlign: "center",
  },
  email: {
    fontWeight: "bold",
    color: Colors.light.primary,
  },
  otpContainer: {
    width: "100%",
    marginBottom: Spacing.lg,
  },
});
