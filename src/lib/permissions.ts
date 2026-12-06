// src/lib/permissions.ts
import type { AuthUser } from '@/types';

/**
 * Devuelve la lista de municipios a los que el usuario tiene acceso,
 * o `null` si tiene acceso GLOBAL (superadmin).
 *
 * Uso típico en un endpoint:
 *
 *   const scope = scopeToMunicipalities(user);
 *   const filter = scope === null
 *     ? {}                                            // superadmin ve todo
 *     : { municipality: { $in: scope } };             // resto se filtra
 *   const items = await SomeModel.find(filter);
 */
export function scopeToMunicipalities(user: AuthUser): string[] | null {
  if (user.role === 'superadmin') return null;
  if (user.role === 'admin') return user.managedMunicipalities;
  return [user.municipality];
}

/** Verifica si el usuario tiene alguno de los roles indicados. */
export function hasRole(user: AuthUser, ...roles: AuthUser['role'][]): boolean {
  return roles.includes(user.role);
}

/** ¿Es superadmin (acceso global)? */
export function isSuperAdmin(user: AuthUser): boolean {
  return user.role === 'superadmin';
}

/** ¿Es admin o superior (admin o superadmin)? */
export function isAdminOrAbove(user: AuthUser): boolean {
  return user.role === 'admin' || user.role === 'superadmin';
}

/** ¿Es mechanic, admin o superadmin? (cualquiera con capacidad operativa) */
export function isStaff(user: AuthUser): boolean {
  return ['mechanic', 'admin', 'superadmin'].includes(user.role);
}

/**
 * ¿Puede el usuario ADMINISTRAR (crear/editar/resolver) un recurso
 * de un municipio dado?
 * - superadmin: sí, cualquier municipio
 * - admin: solo municipios en managedMunicipalities
 * - resto: nunca (aunque sea su propio municipio, no es administrador)
 */
export function canAdminMunicipality(user: AuthUser, municipality: string): boolean {
  if (user.role === 'superadmin') return true;
  if (user.role === 'admin') return user.managedMunicipalities.includes(municipality);
  return false;
}

// ---------------- Workshops ----------------

/** Solo admin y superadmin crean talleres. */
export function canCreateWorkshop(user: AuthUser): boolean {
  return isAdminOrAbove(user);
}

/** Solo admin del municipio o superadmin editan un taller. */
export function canEditWorkshop(user: AuthUser, workshopMunicipality: string): boolean {
  return canAdminMunicipality(user, workshopMunicipality);
}

/** Solo admin del municipio o superadmin activan/desactivan talleres. */
export function canDeactivateWorkshop(
  user: AuthUser,
  workshopMunicipality: string
): boolean {
  return canAdminMunicipality(user, workshopMunicipality);
}

// ---------------- Motorcycles ----------------

/** Solo admin del municipio o superadmin pueden moderar/publicar/despublicar motos ajenas. */
export function canModerateMotorcycle(
  user: AuthUser,
  motorcycleMunicipality: string
): boolean {
  return canAdminMunicipality(user, motorcycleMunicipality);
}

/** El propio vendedor puede editar su moto (o un admin/superadmin). */
export function canEditMotorcycle(
  user: AuthUser,
  sellerId: string,
  motorcycleMunicipality: string
): boolean {
  if (user.userId === sellerId) return true;
  return canAdminMunicipality(user, motorcycleMunicipality);
}

// ---------------- VerificationRecords ----------------

/**
 * ¿Puede el usuario emitir una verificación desde un taller?
 * - mechanic: solo si pertenece a ese taller
 * - admin/superadmin: no emiten verificaciones (las emite el taller)
 */
export function canVerifyFromWorkshop(user: AuthUser, workshopId: string): boolean {
  if (user.role !== 'mechanic') return false;
  return user.workshopId === workshopId;
}

/**
 * ¿Puede el usuario ver el historial completo de verificaciones de una moto?
 * - superadmin: sí, siempre
 * - admin: solo si el municipio de la moto está en sus municipios
 * - mechanic: solo si participó en alguna verificación (el endpoint filtra)
 * - seller: solo sus propias motos
 */
export function canViewVerificationHistory(
  user: AuthUser,
  motorcycleMunicipality: string,
  motorcycleSellerId: string
): boolean {
  if (user.role === 'superadmin') return true;
  if (user.role === 'admin') {
    return user.managedMunicipalities.includes(motorcycleMunicipality);
  }
  if (user.role === 'mechanic') return true; // el endpoint filtra por mechanicId
  return user.userId === motorcycleSellerId;
}

// ---------------- Reports ----------------

/**
 * ¿Puede el usuario RESOLVER un reporte?
 * - superadmin: cualquier reporte, sin importar municipio
 * - admin: solo reportes de sus managedMunicipalities
 * - mechanic/user: nunca
 */
export function canResolveReport(user: AuthUser, reportMunicipality: string): boolean {
  return canAdminMunicipality(user, reportMunicipality);
}

/**
 * ¿Puede el usuario VER un reporte?
 * - superadmin: todos
 * - admin: los de sus municipios
 * - mechanic: los que lo señalan a él o a su taller
 * - user: los que él mismo creó
 */
export function canViewReport(
  user: AuthUser,
  report: {
    municipality: string;
    reportedByUserId: string;
    reportedUserId?: string | null;
    workshopId?: string | null;
    mechanicId?: string | null;
  }
): boolean {
  if (user.role === 'superadmin') return true;
  if (user.role === 'admin') {
    return user.managedMunicipalities.includes(report.municipality);
  }
  if (report.reportedByUserId === user.userId) return true;
  if (user.role === 'mechanic') {
    if (report.mechanicId === user.userId) return true;
    if (report.workshopId && report.workshopId === user.workshopId) return true;
  }
  return false;
}