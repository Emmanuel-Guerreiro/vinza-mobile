/**
 * Schemas and types for the auth module
 */
import { z } from "zod";
import { Bodega } from "../bodega/types";

export const LoginRequestSchema = z.object({
  email: z.string(), //.email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});

export const PasswordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .regex(/[A-Z]/, "La contraseña debe contener al menos una mayúscula")
  .regex(/[a-z]/, "La contraseña debe contener al menos una minúscula")
  .regex(/[0-9]/, "La contraseña debe contener al menos un número")
  .regex(
    /[^A-Za-z0-9]/,
    "La contraseña debe contener al menos un caracter especial",
  );

export const RegisterRequestSchema = z.object({
  email: z.string().email("Email inválido"),
  password: PasswordSchema,
  nombre: z.string().min(1, "Nombre requerido").default(""),
  apellido: z.string().min(1, "Apellido requerido").default(""),
});

export const RecoverPasswordRequestSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const RecoveryPasswordSchema = z.object({
  email: z
    .string({
      message: "El email es requerido",
    })
    .min(1, "El email es requerido")
    .email("Debe ser un email válido"),
});

export const ResetPasswordSchema = z.object({
  code: z
    .string({
      message: "El código es requerido",
    })
    .min(1, "El código es requerido")
    .transform((val) => val.toUpperCase()),
  password: z
    .string({
      message: "La contraseña es requerida",
    })
    .min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const ResetPasswordRequestSchema = z.object({
  code: z.string().min(1, "Código requerido"),
  password: z.string().min(1),
});

export const ValidateAccountRequestSchema = z.object({
  code: z.string().min(6),
  email: z.string().email(),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RecoverPasswordRequest = z.infer<
  typeof RecoverPasswordRequestSchema
>;
export type RecoveryPasswordRequest = z.infer<typeof RecoveryPasswordSchema>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type ResetPasswordData = z.infer<typeof ResetPasswordSchema>;
export type ValidateAccountRequest = z.infer<
  typeof ValidateAccountRequestSchema
>;

export interface Permission {
  id: number;
  nombre: string;
  clave: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

export interface Rol {
  id: number;
  nombre: string;
  permisos: Permission[];
  usuarios: User[];
  bodegaId?: number;
  bodega?: Bodega;
}

export interface User {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  validado?: Date;
  fecha_nacimiento?: Date;
  roles: Rol[];
  bodega?: Bodega;
  created_at?: Date;
}

export interface CalificacionPendiente {
  evento_id: number;
  evento_nombre: string;
  evento_fecha: Date;
  evento_hora: string;
  evento_lugar: string;
  evento_descripcion: string;
  evento_imagen: string;
}

export type UserLogged = User & {
  token: string;
  calificacion_pendiente?: CalificacionPendiente[];
};
