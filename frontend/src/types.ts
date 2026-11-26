export type UserRole = "admin" | "manager" | "member";

export interface UserPublic {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  is_superuser: boolean;
  role: UserRole;
}

export interface UsersPublic {
  data: UserPublic[];
  count: number;
}

export interface UserCreatePayload {
  email: string;
  password: string;
  full_name?: string;
  role: UserRole;
  is_active: boolean;
}

export interface UserUpdatePayload {
  email?: string;
  full_name?: string;
  role?: UserRole;
  is_active?: boolean;
  password?: string;
}

export interface UserUpdateMePayload {
  full_name?: string;
  email?: string;
}

export interface UpdatePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface ItemPublic {
  id: string;
  title: string;
  description: string | null;
  owner_id: string;
  owner_email?: string | null;
  owner_full_name?: string | null;
}

export interface ItemsPublic {
  data: ItemPublic[];
  count: number;
}

export interface ItemCreatePayload {
  title: string;
  description?: string;
}

export interface MetricsPublic {
  total_users: number;
  active_users: number;
  users_by_role: Record<string, number>;
  total_items: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
