"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { MenuProduct } from "@/data/menu";
import type { CartLineInput, CartSelection } from "@/lib/order";

export type CartItem = {
  key: string;
  productId: string;
  quantity: number;
  selections: CartSelection[];
  note?: string;
};

type CartContextValue = {
  items: CartItem[];
  menu: MenuProduct[];
  menuById: ReadonlyMap<string, MenuProduct>;
  hasUnavailableItems: boolean;
  refreshMenu: () => Promise<void>;
  itemCount: number;
  subtotalCents: number;
  isOpen: boolean;
  hydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: Omit<CartLineInput, "quantity"> & { quantity?: number }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "babinda-cart-v1";

function selectionKey(selections: CartSelection[]) {
  return selections
    .map(
      (selection) =>
        `${selection.groupId}:${[...selection.optionIds].sort().join("+")}`,
    )
    .sort()
    .join("|");
}

function makeKey(productId: string, selections: CartSelection[], note?: string) {
  return `${productId}__${selectionKey(selections)}__${(note ?? "").trim().toLowerCase()}`;
}

export function resolveUnitPrice(
  product: MenuProduct,
  selections: CartSelection[],
): number {
  let total = product.priceCents;
  for (const selection of selections) {
    const group = product.optionGroups?.find((entry) => entry.id === selection.groupId);
    if (!group) continue;
    for (const optionId of selection.optionIds) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option) total += option.priceCents;
    }
  }
  return total;
}

export function describeSelections(
  product: MenuProduct | undefined,
  selections: CartSelection[],
) {
  if (!product) return [] as string[];
  const labels: string[] = [];
  for (const selection of selections) {
    const group = product.optionGroups?.find((entry) => entry.id === selection.groupId);
    if (!group) continue;
    for (const optionId of selection.optionIds) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option) labels.push(option.name);
    }
  }
  return labels;
}

export function CartProvider({ children, initialMenu }: { children: ReactNode; initialMenu: MenuProduct[] }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [liveMenu, setLiveMenu] = useState<MenuProduct[]>();
  const menu = liveMenu ?? initialMenu;
  const menuById = useMemo(() => new Map(menu.map((product) => [product.id, product])), [menu]);
  const pathname = usePathname();
  const menuRequest = useRef<AbortController>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshMenu = useCallback(() => {
    menuRequest.current?.abort();
    const controller = new AbortController();
    menuRequest.current = controller;
    return fetch("/api/menu", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<MenuProduct[]> : null)
      .then((products) => {
        if (products && !controller.signal.aborted) setLiveMenu(products);
      })
      .catch(() => {
        // The order endpoint rechecks the menu if the browser cannot refresh it.
      });
  }, []);

  useEffect(() => {
    void refreshMenu();
    window.addEventListener("focus", refreshMenu);
    return () => {
      window.removeEventListener("focus", refreshMenu);
      menuRequest.current?.abort();
    };
  }, [pathname, refreshMenu]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          // Hydrating from localStorage is the one legitimate synchronous state
          // read on mount; it cannot be done during server rendering.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(
            parsed.filter(
              (item) =>
                item &&
                typeof item.productId === "string" &&
                typeof item.key === "string" &&
                Number.isInteger(item.quantity) && item.quantity > 0 &&
                Array.isArray(item.selections),
            ),
          );
        }
      }
    } catch {
      // Ignore corrupt cart data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be full or unavailable; the cart still works for this session.
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (input: Omit<CartLineInput, "quantity"> & { quantity?: number }) => {
      const quantity = Math.max(1, Math.min(20, input.quantity ?? 1));
      const key = makeKey(input.productId, input.selections, input.note);
      setItems((current) => {
        const existing = current.find((item) => item.key === key);
        if (existing) {
          return current.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item,
          );
        }
        return [
          ...current,
          {
            key,
            productId: input.productId,
            quantity,
            selections: input.selections,
            ...(input.note ? { note: input.note } : {}),
          },
        ];
      });
      setIsOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.key !== key)
        : current.map((item) =>
            item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item,
          ),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const { itemCount, subtotalCents, hasUnavailableItems } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let unavailable = false;
    for (const item of items) {
      count += item.quantity;
      const product = menuById.get(item.productId);
      if (!product?.orderable) {
        unavailable = true;
        continue;
      }
      subtotal += resolveUnitPrice(product, item.selections) * item.quantity;
    }
    return { itemCount: count, subtotalCents: subtotal, hasUnavailableItems: unavailable };
  }, [items, menuById]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      menu,
      menuById,
      hasUnavailableItems,
      refreshMenu,
      itemCount,
      subtotalCents,
      isOpen,
      hydrated,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      menu,
      menuById,
      hasUnavailableItems,
      refreshMenu,
      itemCount,
      subtotalCents,
      isOpen,
      hydrated,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
