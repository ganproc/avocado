import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useImportOutlets, useOutlets, useRoutes } from "../../api/queries";
import { Button, Dialog } from "../../ui";
import s from "./actions.module.css";

interface ParsedRow {
  row: number;
  name: string;
  channel: string;
  area: string;
  route: string;
  creditLimit: number;
}

type Refusal = "columns" | "blank" | "route" | "limit" | "duplicate";

const COLUMNS = "name, channel, area, route, creditLimit";

function parse(text: string): { rows: ParsedRow[]; refused: Array<{ row: number; reason: Refusal }> } {
  const rows: ParsedRow[] = [];
  const refused: Array<{ row: number; reason: Refusal }> = [];
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  lines.forEach((line, index) => {
    const cells = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
    if (index === 0 && cells[0]?.toLowerCase() === "name") return;
    const row = rows.length + refused.length + 1;
    if (cells.length < 5) {
      refused.push({ row, reason: "columns" });
      return;
    }
    const [name, channel, area, route, limit] = cells;
    const creditLimit = Number(limit);
    if (!name || !channel || !area) {
      refused.push({ row, reason: "blank" });
      return;
    }
    if (!Number.isFinite(creditLimit) || creditLimit <= 0) {
      refused.push({ row, reason: "limit" });
      return;
    }
    rows.push({ row, name, channel, area, route, creditLimit: Math.round(creditLimit) });
  });
  return { rows, refused };
}

/** Two ways in, one preview: a CSV file or the same rows pasted, checked before anything lands. */
export function ImportOutletsDialog({ onClose, onImported }: { onClose: () => void; onImported: (count: number) => void }) {
  const { t } = useTranslation();
  const outlets = useOutlets();
  const routes = useRoutes();
  const send = useImportOutlets();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parse(text), [text]);
  const codes = new Set((routes.data ?? []).map((route) => route.code));
  const taken = new Set((outlets.data ?? []).map((row) => row.name.toLowerCase()));

  // A row is refused if its route is unknown, or if its name is already on the
  // book or appears twice in the same file.
  const checked = useMemo(() => {
    const refused = [...parsed.refused];
    const clean: ParsedRow[] = [];
    for (const row of parsed.rows) {
      if (!codes.has(row.route)) {
        refused.push({ row: row.row, reason: "route" });
        continue;
      }
      if (taken.has(row.name.toLowerCase())) {
        refused.push({ row: row.row, reason: "duplicate" });
        continue;
      }
      taken.add(row.name.toLowerCase());
      clean.push(row);
    }
    return { clean, refused: refused.sort((a, b) => a.row - b.row) };
  }, [parsed, codes, taken]);

  const read = async (picked: File | undefined) => {
    if (!picked) return;
    setFileName(picked.name);
    setText(await picked.text());
  };

  const save = () => {
    if (checked.clean.length === 0) return;
    send.mutate(
      { rows: checked.clean.map(({ name, channel, area, route, creditLimit }) => ({ name, channel, area, route, creditLimit })) },
      {
        onSuccess: (result) => {
          onImported(result.added);
          onClose();
        },
      },
    );
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t("outlets.importTitle")}
      description={t("outlets.importDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={checked.clean.length === 0 || send.isPending}>
            {t("outlets.importSave", { count: checked.clean.length })}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <p className={s.hint}>{t("outlets.importColumns", { columns: COLUMNS })}</p>
        <div className={s.row}>
          <Button onClick={() => file.current?.click()}>{t("outlets.importPick")}</Button>
          <input
            ref={file}
            type="file"
            accept=".csv,text/csv"
            className={s.file}
            aria-label={t("outlets.importPick")}
            onChange={(event) => void read(event.target.files?.[0])}
          />
          <span className={s.muted}>{fileName || t("outlets.importNoFile")}</span>
        </div>
        <label className={s.field}>
          <span className={s.label}>{t("outlets.importPaste")}</span>
          <textarea
            className={s.paste}
            value={text}
            onChange={(event) => {
              setFileName("");
              setText(event.target.value);
            }}
            rows={4}
            placeholder={`${COLUMNS}\nEl Manar Provisions, Grocery, Maadi, R-02, 120000`}
          />
        </label>
        {text.trim() ? (
          <div className={s.summary}>
            <p className={s.counts}>
              {t("outlets.importCounts", {
                read: parsed.rows.length + parsed.refused.length,
                add: checked.clean.length,
                refused: checked.refused.length,
              })}
            </p>
            {checked.refused.length > 0 ? (
              <ul className={s.refusals}>
                {checked.refused.slice(0, 6).map((item) => (
                  <li key={`${item.row}-${item.reason}`}>
                    {t("outlets.importRow", { row: item.row })} {t(`outlets.refusal.${item.reason}`)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {send.isError ? <p className={s.error}>{t("outlets.importFailed")}</p> : null}
      </div>
    </Dialog>
  );
}
