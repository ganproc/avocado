import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Order } from "../../domain/types";
import { NewOrderDialog } from "./NewOrderDialog";

interface NewOrderValue {
  /** Opens the form from any screen's primary action. */
  open: () => void;
  /** The order just written, until the reader dismisses it. */
  lastCreated: Order | null;
  dismiss: () => void;
}

const NewOrderContext = createContext<NewOrderValue | null>(null);

/** Holds the one order form, so every screen opens the same dialog. */
export function NewOrderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [lastCreated, setLastCreated] = useState<Order | null>(null);

  const value = useMemo<NewOrderValue>(
    () => ({
      open: () => setOpen(true),
      lastCreated,
      dismiss: () => setLastCreated(null),
    }),
    [lastCreated],
  );

  return (
    <NewOrderContext.Provider value={value}>
      {children}
      <NewOrderDialog
        open={open}
        onOpenChange={setOpen}
        onCreated={(order) => {
          setLastCreated(order);
          setOpen(false);
        }}
      />
    </NewOrderContext.Provider>
  );
}

export function useNewOrder(): NewOrderValue {
  const value = useContext(NewOrderContext);
  if (!value) throw new Error("useNewOrder must be used inside NewOrderProvider");
  return value;
}
