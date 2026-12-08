// src/components/admin/AdminUserCard.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'user' | 'mechanic' | 'admin' | 'superadmin';
  municipality: string;
  managedMunicipalities: string[];
  workshopId: string | null;
  isActive: boolean;
  createdAt: string;
}

interface Workshop {
  _id: string;
  name: string;
}

interface Props {
  user: User;
  workshops: Workshop[];
  canEdit: boolean;
  canAssignAdminRoles: boolean;
}

const ROLE_LABEL: Record<User['role'], { label: string; className: string }> = {
  user: { label: 'Usuario', className: 'bg-gray-100 text-gray-700' },
  mechanic: { label: 'Mecánico', className: 'bg-orange-100 text-orange-800' },
  admin: { label: 'Admin', className: 'bg-blue-100 text-blue-800' },
  superadmin: { label: 'Superadmin', className: 'bg-purple-100 text-purple-800' },
};

export function AdminUserCard({
  user,
  workshops,
  canEdit,
  canAssignAdminRoles,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRoleEditor, setShowRoleEditor] = useState(false);
  const [newRole, setNewRole] = useState<User['role']>(user.role);
  const [newWorkshopId, setNewWorkshopId] = useState(user.workshopId ?? '');

  const role = ROLE_LABEL[user.role];
  const workshop = workshops.find((w) => w._id === user.workshopId);

  async function patch(body: Record<string, unknown>, loadingKey: string) {
    setError(null);
    setLoading(loadingKey);
    try {
      const res = await fetch(`/api/admin/usuarios/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Error');
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError('Error de conexión');
      return false;
    } finally {
      setLoading(null);
    }
  }

  async function toggleActive() {
    await patch({ isActive: !user.isActive }, 'toggle');
  }

  async function saveRoleChange() {
    const body: Record<string, unknown> = { role: newRole };
    if (newRole === 'mechanic') {
      if (!newWorkshopId) {
        setError('Un mecánico debe tener un taller asignado');
        return;
      }
      body.workshopId = newWorkshopId;
    }
    const ok = await patch(body, 'role');
    if (ok) setShowRoleEditor(false);
  }

  return (
    <div
      className={`rounded-xl border bg-white overflow-hidden ${
        user.isActive ? 'border-gray-200' : 'border-red-200 bg-red-50/30'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm text-gray-900">
                {user.firstName} {user.lastName}
              </p>
              <span
                className={`rounded-full text-xs font-semibold px-2 py-0.5 ${role.className}`}
              >
                {role.label}
              </span>
              {!user.isActive && (
                <span className="rounded-full bg-red-100 text-red-800 text-xs font-semibold px-2 py-0.5">
                  Inactivo
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">{user.email}</p>
            <p className="text-xs text-gray-500">{user.phone}</p>
            <p className="text-xs text-gray-500 mt-1">
              {user.municipality}
              {user.managedMunicipalities.length > 0 && (
                <span className="text-gray-400">
                  {' '}· administra: {user.managedMunicipalities.join(', ')}
                </span>
              )}
            </p>
            {workshop && (
              <p className="text-xs text-orange-600 mt-1">
                Taller: {workshop.name}
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-600 mt-2" role="alert">
            {error}
          </p>
        )}

        {showRoleEditor && (
          <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nuevo rol
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as User['role'])}
                className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm bg-white"
              >
                <option value="user">Usuario</option>
                <option value="mechanic">Mecánico</option>
                {canAssignAdminRoles && <option value="admin">Admin</option>}
                {canAssignAdminRoles && (
                  <option value="superadmin">Superadmin</option>
                )}
              </select>
            </div>

            {newRole === 'mechanic' && (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Taller asignado
                </label>
                <select
                  value={newWorkshopId}
                  onChange={(e) => setNewWorkshopId(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm bg-white"
                >
                  <option value="">— Selecciona un taller —</option>
                  {workshops.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={saveRoleChange}
                disabled={loading !== null}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading === 'role' ? 'Guardando...' : 'Guardar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRoleEditor(false);
                  setNewRole(user.role);
                  setNewWorkshopId(user.workshopId ?? '');
                  setError(null);
                }}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {canEdit && (
        <div className="border-t border-gray-100 p-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={toggleActive}
            disabled={loading !== null}
            className={`rounded-md px-2.5 py-1 text-xs font-medium disabled:opacity-50 ${
              user.isActive
                ? 'border border-red-200 text-red-600 hover:bg-red-50'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {loading === 'toggle'
              ? '...'
              : user.isActive
                ? 'Desactivar'
                : 'Activar'}
          </button>

          {!showRoleEditor && (
            <button
              type="button"
              onClick={() => setShowRoleEditor(true)}
              disabled={loading !== null}
              className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cambiar rol
            </button>
          )}
        </div>
      )}
    </div>
  );
}