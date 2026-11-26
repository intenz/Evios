import {
  ItemCreatePayload,
  ItemPublic,
  ItemsPublic,
  MetricsPublic,
  TokenResponse,
  UpdatePasswordPayload,
  UserCreatePayload,
  UserPublic,
  UsersPublic,
  UserUpdateMePayload,
  UserUpdatePayload,
} from "../types";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const API_PREFIX = "/api/v1";
const TOKEN_KEY = "evios_access_token";

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail)) {
      return data.detail
        .map((item: { msg?: string }) => item.msg || JSON.stringify(item))
        .join(", ");
    }
  } catch {
    // Ignore JSON parse errors on non-JSON responses.
  }
  return response.statusText || `Request failed with status ${response.status}`;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  { handleUnauthorized = true }: { handleUnauthorized?: boolean } = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    options.body &&
    !(options.body instanceof URLSearchParams) &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && handleUnauthorized) {
    clearToken();
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new ApiError(401, "Session expired. Please sign in again.");
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  async login(email: string, password: string): Promise<TokenResponse> {
    const body = new URLSearchParams();
    body.set("username", email);
    body.set("password", password);

    return request<TokenResponse>(
      "/login/access-token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      },
      { handleUnauthorized: false }
    );
  },

  getMe(): Promise<UserPublic> {
    return request<UserPublic>("/users/me");
  },

  updateMe(payload: UserUpdateMePayload): Promise<UserPublic> {
    return request<UserPublic>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  updateMyPassword(
    payload: UpdatePasswordPayload
  ): Promise<{ message: string }> {
    return request<{ message: string }>("/users/me/password", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  getUsers(): Promise<UsersPublic> {
    return request<UsersPublic>("/users/");
  },

  createUser(payload: UserCreatePayload): Promise<UserPublic> {
    return request<UserPublic>("/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateUser(id: string, payload: UserUpdatePayload): Promise<UserPublic> {
    return request<UserPublic>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteUser(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/users/${id}`, {
      method: "DELETE",
    });
  },

  getMetrics(): Promise<MetricsPublic> {
    return request<MetricsPublic>("/metrics/");
  },

  getItems(): Promise<ItemsPublic> {
    return request<ItemsPublic>("/items/");
  },

  createItem(payload: ItemCreatePayload): Promise<ItemPublic> {
    return request<ItemPublic>("/items/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteItem(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/items/${id}`, {
      method: "DELETE",
    });
  },
};
