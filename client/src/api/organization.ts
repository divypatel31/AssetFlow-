// client/src/api/organization.ts
//
// Thin fetch wrapper around the /organization/* backend routes. Assumes a
// shared `apiFetch` helper exists that attaches auth headers and throws on
// non-2xx responses with the parsed `{ error }` body attached as
// `err.data`. Swap the import path below to match your actual helper.
import { apiFetch } from '../lib/apiFetch';

export type Role = 'EMPLOYEE' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'ADMIN';

export interface Department {
  id: string;
  name: string;
  parentId: string | null;
  isActive: boolean;
  employeeCount: number;
  assetCount: number;
  departmentHead: { id: string; name: string; departmentId: string } | null;
}

export interface AssetCategory {
  id: string;
  name: string;
  warrantyMonths: number | null;
  assetCount: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  departmentId: string | null;
  department: { name: string } | null;
}

export interface EmployeeDirectoryFilters {
  search?: string;
  departmentId?: string;
  role?: Role;
  status?: 'Active' | 'Inactive';
}

// ---------------------------------------------------------------------------
// Departments
// ---------------------------------------------------------------------------

export const getDepartments = () => apiFetch<Department[]>('/organization/departments');

export const createDepartment = (input: { name: string; parentId?: string | null }) =>
  apiFetch<{ message: string; department: Department }>('/organization/departments', {
    method: 'POST',
    body: input,
  });

export const updateDepartment = (
  id: string,
  input: Partial<{ name: string; parentId: string | null }>
) =>
  apiFetch<{ message: string; department: Department }>(`/organization/departments/${id}`, {
    method: 'PATCH',
    body: input,
  });

export const setDepartmentStatus = (id: string, isActive: boolean) =>
  apiFetch<{ message: string; department: Department }>(`/organization/departments/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  });

// ---------------------------------------------------------------------------
// Asset categories
// ---------------------------------------------------------------------------

export const getCategories = () => apiFetch<AssetCategory[]>('/organization/categories');

export const createCategory = (input: { name: string; warrantyMonths?: number | null }) =>
  apiFetch<{ message: string; category: AssetCategory }>('/organization/categories', {
    method: 'POST',
    body: input,
  });

export const updateCategory = (
  id: string,
  input: Partial<{ name: string; warrantyMonths: number | null }>
) =>
  apiFetch<{ message: string; category: AssetCategory }>(`/organization/categories/${id}`, {
    method: 'PATCH',
    body: input,
  });

// Throws with `err.data.error` describing the block (e.g. asset count) when
// the backend returns 409 — surface that message directly, don't re-derive
// the asset count on the client.
export const deleteCategory = (id: string) =>
  apiFetch<{ message: string }>(`/organization/categories/${id}`, { method: 'DELETE' });

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

export const getEmployeeDirectory = (filters: EmployeeDirectoryFilters = {}) => {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.departmentId) params.set('departmentId', filters.departmentId);
  if (filters.role) params.set('role', filters.role);
  if (filters.status) params.set('status', filters.status);
  const qs = params.toString();
  return apiFetch<Employee[]>(`/organization/employees${qs ? `?${qs}` : ''}`);
};

// Role changes only ever send EMPLOYEE / DEPARTMENT_HEAD / ASSET_MANAGER —
// ADMIN is rejected server-side, don't add it to the option list that calls this.
export const updateEmployeeRole = (input: { employeeId: string; newRole: Role; departmentId?: string }) =>
  apiFetch<{ message: string; updatedEmployee: Employee }>('/organization/employees/role', {
    method: 'POST',
    body: input,
  });

export const setEmployeeStatus = (id: string, isActive: boolean) =>
  apiFetch<{ message: string; employee: Employee }>(`/organization/employees/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  });