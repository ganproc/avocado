import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Permission } from "../access/registry";
import type { Me, Role, User } from "../access/types";
import { deleteJson, getJson, patchJson, postJson } from "./client";

export type RoleRow = Role & { members: number };

export const meQuery = (acting: string) => ({
  queryKey: ["me", acting],
  queryFn: () => getJson<Me>("/api/me"),
  staleTime: 0,
});

export const identitiesQuery = {
  queryKey: ["identities"],
  queryFn: () => getJson<{ users: User[]; roles: Role[] }>("/api/dev/identities"),
  staleTime: 0,
};

export const rolesQuery = {
  queryKey: ["roles"],
  queryFn: () => getJson<RoleRow[]>("/api/roles"),
};

export const usersQuery = {
  queryKey: ["users"],
  queryFn: () => getJson<User[]>("/api/users"),
};

export function useRoles(enabled: boolean) {
  return useQuery({ ...rolesQuery, enabled });
}

export function useUsers(enabled: boolean) {
  return useQuery({ ...usersQuery, enabled });
}

/** Whatever changes who may do what refreshes the acting user's own view too. */
function useRefreshAccess() {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: ["roles"] });
    void client.invalidateQueries({ queryKey: ["users"] });
    void client.invalidateQueries({ queryKey: ["me"] });
    void client.invalidateQueries({ queryKey: ["identities"] });
  };
}

export interface RoleInput {
  name: string;
  description: string;
  permissions: Permission[];
}

export function useCreateRole() {
  const refresh = useRefreshAccess();
  return useMutation({
    mutationFn: (input: RoleInput) => postJson<Role>("/api/roles", input),
    onSuccess: refresh,
  });
}

export function useUpdateRole() {
  const refresh = useRefreshAccess();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<RoleInput> & { id: string }) => patchJson<Role>(`/api/roles/${id}`, input),
    onSuccess: refresh,
  });
}

export function useDeleteRole() {
  const refresh = useRefreshAccess();
  return useMutation({
    mutationFn: (id: string) => deleteJson<{ id: string }>(`/api/roles/${id}`),
    onSuccess: refresh,
  });
}

export interface UserInput {
  name: string;
  email: string;
  roleIds: string[];
}

export function useCreateUser() {
  const refresh = useRefreshAccess();
  return useMutation({
    mutationFn: (input: UserInput) => postJson<User>("/api/users", input),
    onSuccess: refresh,
  });
}

export function useUpdateUser() {
  const refresh = useRefreshAccess();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<Pick<User, "name" | "roleIds" | "status">> & { id: string }) =>
      patchJson<User>(`/api/users/${id}`, input),
    onSuccess: refresh,
  });
}
