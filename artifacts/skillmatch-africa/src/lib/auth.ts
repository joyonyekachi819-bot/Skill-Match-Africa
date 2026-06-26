const AUTH_KEY = "skillmatch_user";
const TOKEN_KEY = "skillmatch_token";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  accountType: "skill_provider" | "employer" | "learner" | "admin";
  avatarUrl?: string | null;
  country: string;
  skillScore: number;
  profileCompletion: number;
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function storeAuth(user: AuthUser, token: string): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getStoredUser() && !!getStoredToken();
}
