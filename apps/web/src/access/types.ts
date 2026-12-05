import type { Permission } from "./registry";

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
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

export interface Me {
  user: User;
  roles: Role[];
  permissions: Permission[];
  preview: boolean;
}
