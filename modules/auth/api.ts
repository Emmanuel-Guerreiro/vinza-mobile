import { apiFetch } from "../../lib/api";
import {
  LoginRequest,
  RecoveryPasswordRequest,
  RegisterRequest,
  ResetPasswordData,
  UserLogged,
  ValidateAccountRequest,
} from "./types";

export async function login(data: LoginRequest) {
  const response = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.json() as Promise<UserLogged>;
}

export async function register(data: RegisterRequest) {
  const response = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.json() as Promise<UserLogged>;
}

export async function recoverPassword(email: string) {
  return apiFetch("/auth/recover-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function recoveryPassword(data: RecoveryPasswordRequest) {
  const response = await apiFetch("/auth/recovery-password", {
    method: "POST",
    body: JSON.stringify(data),
    cache: "no-store",
  });
  return response.json() as Promise<{ message: string }>;
}

export async function resetPassword(token: string, password: string) {
  return apiFetch("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export async function resetPasswordWithCode(data: ResetPasswordData) {
  const response = await apiFetch("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
    cache: "no-store",
  });
  return response.json() as Promise<{ message: string }>;
}

export async function validateAccount(data: ValidateAccountRequest) {
  const response = await apiFetch("/auth/validate", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.json() as Promise<UserLogged>;
}

export async function requestValidation(email: string) {
  return apiFetch("/auth/request-validation", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function dismissNotification(eventoId: number): Promise<void> {
  const response = await apiFetch(`/auth/notification/${eventoId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Error al descartar la notificación");
  }
}
