import { Colors } from "@/constants/colors";
import { ROUTES } from "@/constants/routes";
import { BorderRadius, Spacing } from "@/constants/spacing";
import { useSession } from "@/lib/context";
import { TermsModal } from "@/modules/auth/components/terms-modal";
import { RegisterRequestSchema } from "@/modules/auth/types";
import { MaterialIcons } from "@expo/vector-icons";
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
import { z } from "zod";

// Extend RegisterRequestSchema to include confirmPassword and match password
const RegisterFormSchema = RegisterRequestSchema.omit({
  nombre: true,
  apellido: true,
})
  .extend({
    confirmPassword: z.string().min(1, "Confirma tu contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof RegisterFormSchema>;

export const RegisterForm: React.FC = () => {
  const { signUp } = useSession();
  const router = useRouter();
  const [termsVisible, setTermsVisible] = useState(false);
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const password = watch("password");

  const onSubmit = async (data: RegisterFormData) => {
    await signUp({
      email: data.email,
      nombre: "",
      apellido: "",
      password: data.password,
    });
    router.replace(ROUTES["VALIDATE"]);
  };

  return (
    <>
      <View style={styles.form}>
        <Text style={styles.label}>Correo electrónico</Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="example@gmail.com"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Colors.light.text.secondary}
            />
          )}
        />
        {errors.email && (
          <Text style={styles.errorText}>{errors.email.message}</Text>
        )}
        <Text style={[styles.label, { marginTop: Spacing.lg }]}>
          Contraseña
        </Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.password && styles.inputError]}
              placeholder="********"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              placeholderTextColor={Colors.light.text.secondary}
            />
          )}
        />
        {password && (
          <View style={styles.passwordRequirements}>
            <View style={styles.requirementRow}>
              <MaterialIcons
                name={password.length >= 8 ? "check" : "close"}
                size={16}
                color={password.length >= 8 ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirementText,
                  password.length >= 8 && styles.requirementTextMet,
                ]}
              >
                Al menos 8 caracteres
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <MaterialIcons
                name={/[A-Z]/.test(password) ? "check" : "close"}
                size={16}
                color={/[A-Z]/.test(password) ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirementText,
                  /[A-Z]/.test(password) && styles.requirementTextMet,
                ]}
              >
                Al menos una mayúscula
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <MaterialIcons
                name={/[a-z]/.test(password) ? "check" : "close"}
                size={16}
                color={/[a-z]/.test(password) ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirementText,
                  /[a-z]/.test(password) && styles.requirementTextMet,
                ]}
              >
                Al menos una minúscula
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <MaterialIcons
                name={/[0-9]/.test(password) ? "check" : "close"}
                size={16}
                color={/[0-9]/.test(password) ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirementText,
                  /[0-9]/.test(password) && styles.requirementTextMet,
                ]}
              >
                Al menos un número
              </Text>
            </View>
            <View style={styles.requirementRow}>
              <MaterialIcons
                name={/[^A-Za-z0-9]/.test(password) ? "check" : "close"}
                size={16}
                color={/[^A-Za-z0-9]/.test(password) ? "#22C55E" : "#EF4444"}
              />
              <Text
                style={[
                  styles.requirementText,
                  /[^A-Za-z0-9]/.test(password) && styles.requirementTextMet,
                ]}
              >
                Al menos un caracter especial
              </Text>
            </View>
          </View>
        )}
        <Text style={[styles.label, { marginTop: Spacing.lg }]}>
          Repetir contraseña
        </Text>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[
                styles.input,
                errors.confirmPassword && styles.inputError,
              ]}
              placeholder="********"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              placeholderTextColor={Colors.light.text.secondary}
            />
          )}
        />
        {errors.confirmPassword && (
          <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
        )}

        <TouchableOpacity
          style={styles.termsButton}
          onPress={() => setTermsVisible(true)}
        >
          <Text style={styles.termsText}>Términos y condiciones</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.submitButton,
            (isSubmitting || !isValid) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit, (errors) => {
            // eslint-disable-next-line no-console
            console.log("Form validation errors:", errors);
          })}
          disabled={isSubmitting || !isValid}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Registrando..." : "Registrarme"}
          </Text>
        </TouchableOpacity>
      </View>
      <TermsModal
        visible={termsVisible}
        onClose={() => setTermsVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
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
  passwordRequirements: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  requirementText: {
    color: Colors.light.text.secondary,
    fontSize: 12,
  },
  requirementTextMet: {
    color: Colors.light.text.primary,
  },
  termsButton: {
    marginTop: Spacing.xl,
    alignItems: "center",
  },
  termsText: {
    color: Colors.light.primary,
    fontSize: 14,
    textDecorationLine: "underline",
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
});
