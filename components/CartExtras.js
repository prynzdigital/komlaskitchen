"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useSite } from "@/components/SiteDataProvider";
import { computeUnitPrice, extraCartItem, formatCurrency, menuExtras } from "@/lib/pricing";

// "Complete your meal" — one-tap sides, extras and drinks on the Cart page.
// Tapping an extra that is already in the cart adds one more to that line.
export default function CartExtras() {
  const { items, addItem, updateQuantity } = useCart();
  const { menu } = useSite();
  const [flash, setFlash] = useState(null);
  const extras = menuExtras(menu.items);
  if (!extras.length) return null;

  const add = (x) => {
    const line = items.find((i) => i.menuItemId === x.id && !i.selectedSize && !i.selectedProtein);
    if (line) updateQuantity(line.cartItemId, line.quantity + 1);
    else addItem(extraCartItem(x));
    setFlash(x.id);
    setTimeout(() => setFlash((f) => (f === x.id ? null : f)), 1200);
  };

  return (
    <div className="lx-glass lx-cart-extras">
      <div className="lx-cart-extras-head">
        <h4>Complete your meal</h4>
        <span>Tap to add sides, extras and drinks</span>
      </div>
      <div className="lx-cart-extras-list">
        {extras.map((x) => {
          const inCart = items
            .filter((i) => i.menuItemId === x.id && !i.selectedSize && !i.selectedProtein)
            .reduce((n, i) => n + i.quantity, 0);
          return (
            <button key={x.id} type="button" className={`lx-extra-pill${flash === x.id ? " flash" : ""}`} onClick={() => add(x)}>
              <i className={`fas ${flash === x.id ? "fa-check" : "fa-plus"}`} aria-hidden="true" />
              <span>{x.name}</span>
              <b>{formatCurrency(computeUnitPrice(x))}</b>
              {inCart > 0 && <em aria-label={`${inCart} in cart`}>×{inCart}</em>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
