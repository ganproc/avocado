import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { identitiesQuery } from "../api/access";
import { DEFAULT_ACTING, setActing, useActing } from "../api/acting";
import { useAccess } from "../access";
import { Pill, Select } from "../ui";
import s from "./Header.module.css";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

/**
 * Development identity switcher: walk the app as any person, or preview a
 * role no one holds yet. It changes who the requests are made as and nothing
 * else; every check still runs. It goes away with the mock API.
 */
export function IdentitySwitcher() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const acting = useActing();
  const { user, roles, preview } = useAccess();
  const identities = useQuery(identitiesQuery);

  const people = identities.data?.users ?? [];
  const catalogue = identities.data?.roles ?? [];
  const roleName = (id: string) => catalogue.find((role) => role.id === id)?.name ?? id;

  const options = [
    ...people.map((person) => ({
      value: person.id,
      label:
        `${person.name} · ${person.roleIds.map(roleName).join(" + ")}` +
        (person.status === "disabled" ? ` · ${t("access.status.disabled")}` : ""),
    })),
    ...catalogue.map((role) => ({
      value: `role:${role.id}`,
      label: t("access.switcher.previewRole", { role: role.name }),
    })),
  ];

  const change = (next: string) => {
    if (next === acting) return;
    setActing(next);
    // Everything on screen was read as the previous identity.
    void client.resetQueries();
  };

  const roleList = roles.map((role) => role.name).join(" + ");

  return (
    <div className={s.identity}>
      <span className={s.avatar} aria-hidden="true">
        {initials(user.name)}
      </span>
      <Select
        label={t("access.switcher.label")}
        variant="chrome"
        className={s.identitySelect}
        value={acting}
        onChange={change}
        options={options}
        placeholder={user.name}
      />
      {acting !== DEFAULT_ACTING ? (
        <Pill tone={preview ? "watch" : "info"} dot>
          {preview
            ? t("access.switcher.previewing", { role: roleList })
            : user.status === "disabled"
              ? t("access.switcher.actingDisabled", { name: user.name })
              : t("access.switcher.acting", { name: user.name })}
        </Pill>
      ) : null}
    </div>
  );
}
