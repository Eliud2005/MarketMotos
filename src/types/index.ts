// src/types/index.ts

/**
 * Roles del sistema.
 * - user:       vendedor/comprador estándar (opera en su municipio)
 * - mechanic:   mecánico de un taller aliado (pertenece a un workshopId)
 * - admin:      administra uno o varios municipios (managedMunicipalities)
 * - superadmin: acceso global sin restricción de municipio
 */
export type UserRole = 'user' | 'mechanic' | 'admin' | 'superadmin';

/** Payload que se guarda en el JWT de sesión */
export interface AuthUser {
  userId: string;
  role: UserRole;
  municipality: string;
  managedMunicipalities: string[];
  workshopId: string | null;
}

/** Payload para registro público (siempre crea role: 'user') */
export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  municipality: string;
}

/** Payload para login */
export interface LoginInput {
  identifier: string; // email o teléfono
  password: string;
}