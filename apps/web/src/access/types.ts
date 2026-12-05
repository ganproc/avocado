import type { Permission } from "./registry";

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  /** System roles cannot be edited or deleted. */
  system: boolean;
}

export type UserStatus = "active" | "disabled";

export interface User {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  roleIds: string[];
}

/** What `GET /api/me` returns: the acting user, their roles and what they may do. */
export interface Me {
  user: User;
  roles: Role[];
  permissions: Permission[];
  /** True when the identity is a role preview rather than a person. */
  preview: boolean;
}
