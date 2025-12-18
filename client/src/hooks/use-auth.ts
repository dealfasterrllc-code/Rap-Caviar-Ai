import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";

async function fetchUser(): Promise<User | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export function useAuth() {
  // For development, always return a dummy user
  const dummyUser: User = {
    id: "dev-user-12345",
    username: "DevTester",
    email: "tester@dev.com"
  };

  return {
    user: dummyUser,
    isLoading: false,
    isAuthenticated: true,
  };
}
