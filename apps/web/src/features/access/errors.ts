import type { TFunction } from "i18next";
import { ApiError } from "../../api/client";

/** The sentence for a refusal: the server's own reason when it gave one. */
export function reasonFor(error: unknown, t: TFunction): string {
  if (error instanceof ApiError) {
    const key = error.code ?? "";
    const known = [
      "name-taken",
      "email-taken",
      "last-admin",
      "self-lockout",
      "role-in-use",
      "system-role",
      "role-required",
      "name-required",
      "name-and-email-required",
      "unknown-role",
      "unknown-permission",
      "forbidden",
      "user-disabled",
    ];
    if (known.includes(key)) return t(`access.errors.${key}`);
  }
  return t("access.errors.generic");
}
