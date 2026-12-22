"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Address, Cart, CartLine, Customer } from "@/lib/types";

export type NewLine = Pick<CartLine, "id" | "name" | "slug" | "image" | "price" | "options"> & {
  quantity: number;
  currency: string;
  variation?: { attribute: string; value: string }[];
};

type Store = {
  ready: boolean;
  cart: Cart | null;
  customer: Customer | null;
  /** True while the shown cart is ahead of the server. */
  busy: boolean;
  error: string;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
  add: (line: NewLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  send: (body: Record<string, unknown>) => Promise<string>;
};

const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error("useStore needs StoreProvider");
  return store;
}

const EMPTY_ADDRESS: Address = { first_name: "", last_name: "", address_1: "", city: "", state: "", postcode: "", country: "" };

/** Recalculate the parts the browser can know, until the server's cart arrives. */
function withLines(cart: Cart, lines: CartLine[]): Cart {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return {
    ...cart,
    lines: lines.map((line) => ({ ...line, total: line.price * line.quantity })),
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    total: cart.total - cart.subtotal + subtotal,
  };
}

const emptyCart = (currency: string): Cart => ({
  currency,
  count: 0,
  lines: [],
  coupons: [],
  fees: [],
  subtotal: 0,
  discount: 0,
  shipping: null,
  tax: 0,
  total: 0,
  needs_shipping: true,
  rates: [],
  payment_methods: [],
  billing: EMPTY_ADDRESS,
  shipping_address: EMPTY_ADDRESS,
  errors: [],
});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const open = useRef(0);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const track = useCallback((change: 1 | -1) => {
    open.current += change;
    setPending(open.current);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/session", { cache: "no-store" });
      if (!response.ok) return;
      const session: { cart: Cart | null; customer: Customer | null } = await response.json();
      setCustomer(session.customer);
      if (open.current === 0) setCart(session.cart);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // The visitor's cart and account live on the server, load them once per visit.
    refresh().catch(() => {});
  }, [refresh]);

  /** Cart changes run one after another. Returns an error message, or "" when it worked. */
  const send = useCallback(
    (body: Record<string, unknown>) => {
      track(1);
      setError("");
      const job = queue.current.then(async () => {
        let message = "";
        let next: Cart | null = null;
        try {
          const response = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          const result = await response.json();
          next = result.cart ?? null;
          message = result.error ?? "";
        } catch {
          message = "We could not reach the store. Check your connection and try again.";
        }
        track(-1);
        if (next && open.current === 0) setCart(next);
        else if (message && !next) await refresh().catch(() => {});
        if (message) setError(message);
        return message;
      });
      queue.current = job;
      return job;
    },
    [refresh, track],
  );

  const add = useCallback(
    ({ variation, currency, ...line }: NewLine) => {
      setCart((current) => {
        const base = current ?? emptyCart(currency);
        const existing = base.lines.find((item) => item.id === line.id);
        const lines = existing
          ? base.lines.map((item) => (item === existing ? { ...item, quantity: Math.min(item.max, item.quantity + line.quantity) } : item))
          : [...base.lines, { ...line, key: `new-${line.id}`, max: line.quantity, regular: line.price, total: line.price * line.quantity }];
        return withLines(base, lines);
      });
      setDrawerOpen(true);
      void send({ action: "add", id: line.id, quantity: line.quantity, ...(variation?.length ? { variation } : {}) });
    },
    [send],
  );

  const setQuantity = useCallback(
    (key: string, quantity: number) => {
      setCart((current) => current && withLines(current, current.lines.map((line) => (line.key === key ? { ...line, quantity } : line))));
      // Several quick clicks become one request.
      const waiting = timers.current.get(key);
      if (waiting) clearTimeout(waiting);
      else track(1);
      timers.current.set(
        key,
        setTimeout(() => {
          timers.current.delete(key);
          void send({ action: "update", key, quantity });
          track(-1);
        }, 350),
      );
    },
    [send, track],
  );

  const remove = useCallback(
    (key: string) => {
      const waiting = timers.current.get(key);
      if (waiting) {
        clearTimeout(waiting);
        timers.current.delete(key);
        track(-1);
      }
      setCart((current) => current && withLines(current, current.lines.filter((line) => line.key !== key)));
      void send({ action: "remove", key });
    },
    [send, track],
  );

  const store = useMemo(
    () => ({ ready, cart, customer, busy: pending > 0, error, drawerOpen, setDrawerOpen, refresh, add, setQuantity, remove, send }),
    [ready, cart, customer, pending, error, drawerOpen, refresh, add, setQuantity, remove, send],
  );

  return <StoreContext value={store}>{children}</StoreContext>;
}
