import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { UserDetails } from "../types/user";

const AUTH_TOKEN_KEY = "gaming-token";
const listeners = new Set<() => void>();

export const notifyAuthChange = () => {
  listeners.forEach((listener) => listener());
};

const readStoredToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

const useLoggedInUser = () => {
  const [token, setToken] = useState<string | null>(null);
  const [hasCheckedStorage, setHasCheckedStorage] = useState(false);

  useEffect(() => {
    const syncToken = () => {
      setToken(readStoredToken());
      setHasCheckedStorage(true);
    };

    syncToken();
    listeners.add(syncToken);

    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === AUTH_TOKEN_KEY) {
        syncToken();
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      listeners.delete(syncToken);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const { data, mutate, error } = useSWR<UserDetails>(
    hasCheckedStorage && token ? "/me/details" : null
  );

  const isUnauthorized =
    axios.isAxiosError(error) && error.response?.status === 401;

  const loading = !hasCheckedStorage || (Boolean(token) && !data && !error);
  const isInitialized =
    hasCheckedStorage && (!token || data !== undefined || error !== undefined);
  const loggedOut = useMemo(
    () => hasCheckedStorage && (!token || isUnauthorized),
    [hasCheckedStorage, token, isUnauthorized]
  );

  return {
    loading,
    isInitialized,
    loggedOut,
    user: token && !isUnauthorized ? data : undefined,
    mutate,
  };
};

export default useLoggedInUser;
