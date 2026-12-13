import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BACKEND_URL } from "../api/config";

const ShopContext = createContext();

async function getStoredUser() {
  try {
    const s = await AsyncStorage.getItem("user");
    if (!s) return null;
    const parsed = JSON.parse(s);
    return parsed.user ? { ...parsed, ...parsed.user } : parsed;
  } catch {
    return null;
  }
}

function getUid(u) {
  return u ? u.id || u.userId || null : null;
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [savedForLater, setSavedForLater] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [sessionReady, setSessionReady] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const cartRef = useRef([]);
  const wishlistRef = useRef([]);
  const loadingCartRef = useRef(false);
  const loadingWishlistRef = useRef(false);

  cartRef.current = cart;
  wishlistRef.current = wishlist;

  const loadCart = useCallback(async () => {
    if (loadingCartRef.current) return;
    loadingCartRef.current = true;
    try {
      const u = await getStoredUser();
      setCustomer((prev) => {
        const prevId = getUid(prev);
        const nextId = getUid(u);
        return prevId === nextId && prev ? prev : u;
      });
      const uid = getUid(u);
      if (!uid) {
        setCart((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const res = await fetch(`${BACKEND_URL}/api/cart/user/${uid}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setCart(data.map((i) => ({ ...i, productId: i.productId || i.id })));
        }
      }
    } catch (e) {
      console.log("loadCart error:", e);
    } finally {
      loadingCartRef.current = false;
    }
  }, []);

  const loadWishlist = useCallback(async () => {
    if (loadingWishlistRef.current) return;
    loadingWishlistRef.current = true;
    try {
      const u = await getStoredUser();
      const uid = getUid(u);
      if (!uid) {
        setWishlist((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const res = await fetch(`${BACKEND_URL}/api/wishlist/user/${uid}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setWishlist(data.map((i) => ({ ...i, id: i.productId || i.id })));
        }
      }
    } catch (e) {
      console.log("loadWishlist error:", e);
    } finally {
      loadingWishlistRef.current = false;
    }
  }, []);

  useEffect(() => {
    loadCart();
    loadWishlist();
  }, [loadCart, loadWishlist]);

  const removeFromCart = useCallback((id) => {
    const next = cartRef.current.filter((i) => (i.productId || i.id) !== id);
    setCart(next);

    (async () => {
      const u = await getStoredUser();
      const uid = getUid(u);
      if (uid) {
        try {
          await fetch(
            `${BACKEND_URL}/api/cart/remove?userId=${uid}&productId=${id}`,
            { method: "DELETE" }
          );
        } catch (e) {
          console.log("removeFromCart sync error:", e);
        }
      }
    })();
  }, []);

  const changeQuantity = useCallback(
    (id, newQty) => {
      if (newQty < 1) {
        removeFromCart(id);
        return;
      }
      const next = cartRef.current.map((i) =>
        (i.productId || i.id) === id ? { ...i, quantity: newQty } : i
      );
      setCart(next);

      (async () => {
        const u = await getStoredUser();
        const uid = getUid(u);
        if (uid) {
          try {
            await fetch(`${BACKEND_URL}/api/cart/update`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: uid,
                productId: id,
                quantity: newQty,
              }),
            });
          } catch (e) {
            console.log("changeQuantity sync error:", e);
          }
        }
      })();
    },
    [removeFromCart]
  );

  const addToCart = useCallback((product, qty = 1) => {
    const pid = product.id || product.productId;
    const existing = cartRef.current.find((i) => (i.productId || i.id) === pid);
    let next;
    if (existing) {
      next = cartRef.current.map((i) =>
        (i.productId || i.id) === pid
          ? { ...i, quantity: i.quantity + qty }
          : i
      );
    } else {
      next = [
        ...cartRef.current,
        {
          productId: pid,
          id: pid,
          name: product.name,
          price: product.price,
          mrp: product.mrp || product.price,
          image1: product.image1 || product.image || null,
          image: product.image1 || product.image || null,
          brand: product.brand,
          category: product.category,
          stockQty: product.stockQty || 999,
          quantity: qty,
        },
      ];
    }
    setCart(next);

    (async () => {
      const u = await getStoredUser();
      const uid = getUid(u);
      if (uid) {
        try {
          await fetch(`${BACKEND_URL}/api/cart/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: uid,
              productId: pid,
              quantity: qty,
            }),
          });
        } catch (e) {
          console.log("addToCart sync error:", e);
        }
      }
    })();
  }, []);

  const addQuantity = useCallback(
    (id) => {
      const item = cartRef.current.find((i) => (i.productId || i.id) === id);
      if (item) changeQuantity(id, item.quantity + 1);
    },
    [changeQuantity]
  );

  const clearCart = useCallback(async () => {
    const items = [...cartRef.current];
    setCart([]);
    const u = await getStoredUser();
    const uid = getUid(u);
    if (uid) {
      for (const it of items) {
        try {
          await fetch(
            `${BACKEND_URL}/api/cart/remove?userId=${uid}&productId=${
              it.productId || it.id
            }`,
            { method: "DELETE" }
          );
        } catch {}
      }
    }
  }, []);

  const addToWishlist = useCallback(async (product) => {
    const pid = product.productId || product.id;
    if (wishlistRef.current.some((w) => (w.productId || w.id) === pid)) {
      return false;
    }
    const newItem = {
      id: pid,
      productId: pid,
      name: product.name,
      price: product.price,
      mrp: product.mrp || product.price,
      image1: product.image1 || product.image || null,
      brand: product.brand,
      category: product.category,
    };
    setWishlist((prev) => [...prev, newItem]);

    const u = await getStoredUser();
    const uid = getUid(u);
    if (uid) {
      try {
        await fetch(`${BACKEND_URL}/api/wishlist/add`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: uid, productId: pid }),
        });
      } catch (e) {
        console.log("addToWishlist sync error:", e);
      }
    }
    return true;
  }, []);

  const removeFromWishlist = useCallback(async (productId) => {
    setWishlist((prev) =>
      prev.filter((item) => (item.productId || item.id) !== productId)
    );
    const u = await getStoredUser();
    const uid = getUid(u);
    if (uid) {
      try {
        await fetch(
          `${BACKEND_URL}/api/wishlist/remove?userId=${uid}&productId=${productId}`,
          { method: "DELETE" }
        );
      } catch (e) {
        console.log("removeFromWishlist sync error:", e);
      }
    }
  }, []);

  const getCartTotal = useCallback(
    () => cart.reduce((s, i) => s + (i.price || 0) * i.quantity, 0),
    [cart]
  );

  const addItemsToCart = useCallback(
    async (items) => {
      for (const it of items) addToCart(it, it.quantity || 1);
    },
    [addToCart]
  );

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      savedForLater,
      customer,
      sessionReady,
      notifications,
      addToCart,
      addItemsToCart,
      changeQuantity,
      addQuantity,
      removeFromCart,
      clearCart,
      getCartTotal,
      loadCart,
      loadWishlist,
      addToWishlist,
      removeFromWishlist,
    }),
    [
      cart,
      wishlist,
      savedForLater,
      customer,
      sessionReady,
      notifications,
      addToCart,
      addItemsToCart,
      changeQuantity,
      addQuantity,
      removeFromCart,
      clearCart,
      getCartTotal,
      loadCart,
      loadWishlist,
      addToWishlist,
      removeFromWishlist,
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  return useContext(ShopContext);
}