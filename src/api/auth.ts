import { http } from "./client";
import type { User } from "./types";

export interface LoginPayload { username: string; password: string }
export interface LoginResult {
  message?: string;
  access: string;
  refresh: string;
  user: User;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    http.post<LoginResult>("/api/login/", payload, { skipAuth: true }),

  logout: () => http.post<{ message?: string }>("/api/logout/", {}),

  currentUser: () => http.get<User | { user: User }>("/api/user/"),

  register: (payload: { username: string; email: string; password1: string; password2: string }) =>
    http.post<{ success?: boolean; message?: string; errors?: Record<string, string[]> }>(
      "/api/register/",
      payload,
      { skipAuth: true }
    ),

  google: (id_token: string) =>
    http.post<LoginResult>("/api/auth/google/", { id_token }, { skipAuth: true }),

  refresh: (refresh: string) =>
    http.post<{ access: string }>("/api/auth/refresh/", { refresh }, { skipAuth: true }),

  passwordReset: (email: string) =>
    http.post<{ message?: string }>("/api/password/reset/", { email }, { skipAuth: true }),

  passwordResetConfirm: (payload: {
    uid: string;
    token: string;
    new_password1: string;
    new_password2: string;
  }) => http.post<{ message?: string }>("/api/password/reset/confirm/", payload, { skipAuth: true }),

  resendVerification: (email: string) =>
    http.post<{ message?: string }>("/api/resend-verification/", { email }, { skipAuth: true }),
};
