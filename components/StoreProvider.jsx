"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const StoreContext = createContext(null);

const CART_KEY = "sigma_cart";
const WISH_KEY = "sigma_wishlist";

function readLS(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lineKey(item) {
  return [item.productId, item.size || "", item.color || ""].join("::");
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const syncedRef = useRef(false);

  // Hydrate from localStorage after mount (keeps SSR markup stable).
  useEffect(() => {
    setCart(readLS(CART_KEY, []));
    setWishlist(readLS(WISH_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  // Session
  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Merge the server wishlist once, the first time a signed-in user is seen.
  useEffect(() => {
    if (!user || !ready || syncedRef.current) return;
    syncedRef.current = true;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        const data = await res.json();
        const merged = Array.from(
          new Set([...(data.wishlist || []), ...readLS(WISH_KEY, [])])
        );
        setWishlist(merged);
      } catch {
        /* offline is fine — localStorage still holds the wishlist */
      }
    })();
  }, [user, ready]);

  // Push wishlist changes up for signed-in customers.
  useEffect(() => {
    if (!ready || !user || !syncedRef.current) return;
    const id = setTimeout(() => {
      fetch("/api/wishlist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist }),
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(id);
  }, [wishlist, user, ready]);

  const toast = useCallback((message, tone = "default") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const addToCart = useCallback(
    (product, { size = "", color = "", qty = 1, silent = false } = {}) => {
      const item = {
        productId: product._id,
        title: product.title,
        slug: product.slug,
        image: product.images?.[0] || "",
        price: product.price,
        comparePrice: product.comparePrice || 0,
        size,
        color,
        qty,
      };

      setCart((prev) => {
        const key = lineKey(item);
        const found = prev.find((p) => lineKey(p) === key);
        if (found) {
          return prev.map((p) =>
            lineKey(p) === key ? { ...p, qty: p.qty + qty } : p
          );
        }
        return [...prev, item];
      });

      if (!silent) toast(`${product.title} added to bag`);
    },
    [toast]
  );

  const updateQty = useCallback((key, qty) => {
    setCart((prev) =>
      prev
        .map((p) => (lineKey(p) === key ? { ...p, qty: Math.max(1, qty) } : p))
        .filter((p) => p.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((p) => lineKey(p) !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId, title) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          toast(title ? `${title} removed from wishlist` : "Removed from wishlist");
          return prev.filter((id) => id !== productId);
        }
        toast(title ? `${title} saved to wishlist` : "Saved to wishlist");
        return [...prev, productId];
      });
    },
    [toast]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    syncedRef.current = false;
    toast("Signed out");
  }, [toast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.qty, 0),
    [cart]
  );

  const value = {
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    lineKey,
    wishlist,
    toggleWishlist,
    isWishlisted,
    user,
    setUser,
    refreshUser,
    logout,
    ready,
    cartOpen,
    setCartOpen,
    toast,
    toasts,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      <Toaster toasts={toasts} />
    </StoreContext.Provider>
  );
}

function Toaster({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[200] flex w-[92vw] max-w-sm -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-6 sm:translate-x-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-fade-up rounded-sm bg-ink px-4 py-3 text-sm text-white shadow-lg shadow-black/10"
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
