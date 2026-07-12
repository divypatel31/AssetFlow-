import api from "./axios";

// Matches server/src/modules/auth/auth.controller.ts + auth.routes.ts
//
// Actual contract:
//   POST /auth/signup           { name, email, password }  -> { message, userId }   (no token — user must log in after)
//   POST /auth/login            { email, password }         -> { token, user }
//   POST /auth/forgot-password  { email }                   -> { message }          (stubbed on backend for now)
//   GET  /auth/me                (Bearer token)             -> { user }

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "ASSET_MANAGER" | "DEPARTMENT_HEAD" | "EMPLOYEE";
  departmentId: string | null;
}

interface LoginResponse {
  token: string;
  user: AuthUser;
}

interface SignupResponse {
  message: string;
  userId: string;
}

export async function signup(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<SignupResponse> {
  const { data } = await api.post<SignupResponse>("/auth/signup", payload);
  return data;
}

export async function login(payload: {
  email: string;
  password: string;
}): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/auth/login", payload);
  return data;
}

export async function forgotPassword(payload: {
  email: string;
}): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(
    "/auth/forgot-password",
    payload
  );
  return data;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>("/auth/me");
  return data.user;
}

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem("user");
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}