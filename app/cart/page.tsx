
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("yave-cart");
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        localStorage.removeItem("yave-cart");
      }
    }
  }, []);

  function updateCart(updated: CartItem[]) {
    setItems(updated);
    localStorage.setItem("yave-cart", JSON.stringify(updated));
  }

  function changeQuantity(id: string, amount: number) {
    const updated = items
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter((item) => item.quantity > 0);

    updateCart(updated);
  }

  function removeItem(id: string) {
    updateCart(items.filter((item) => item.id !== id));
  }

  function proceedToCheckout() {
    if (items.length === 0) {
      alert("Your shopping bag is empty.");
      return;
    }

    router.push("/checkout");
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#fffafd] text-[#35232d]">
      <header className="bg-[#f5e8ee] px-5 py-8 text-center">
        <a href="/" className="font-serif text-3xl tracking-widest text-[#9e6682]">
          YAVE JEWELS
        </a>
        <h1 className="mt-5 font-serif text-3xl">Your Shopping Bag</h1>
      </header>

      <section className="mx-auto max-w-4xl px-5 py-10">
        {items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl">Your bag is empty</p>
            <a href="/" className="mt-6 inline-block bg-[#bd8fa5] px-8 py-3 text-white">
              CONTINUE SHOPPING
            </a>
          </div>
        ) : (
          <>
            {items.map((item) => (
              <div key={item.id} className="mb-6 flex gap-4 border-b border-pink-100 pb-6">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-28 w-28 object-cover"
                />

                <div className="flex-1">
                  <h2 className="font-serif text-lg">{item.name}</h2>
                  <p className="mt-2 text-[#9e6682]">₹{item.price}</p>

                  <div className="mt-3 flex items-center gap-4">
                    <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="mt-3 text-xs underline"
                  >
                    Remove
                  </button>
                </div>

                <p className="font-medium">
                  ₹{item.price * item.quantity}
                </p>
              </div>
            ))}

            <div className="mt-8 flex justify-between text-xl">
              <span className="font-serif">Total</span>
              <span>₹{total}</span>
            </div>

            <button
              type="button"
              onClick={proceedToCheckout}
              className="mt-8 w-full bg-[#bd8fa5] py-4 text-white hover:bg-[#a97690] transition"
            >
              PROCEED TO CHECKOUT
            </button>
          </>
        )}
      </section>
    </main>
  );
}
