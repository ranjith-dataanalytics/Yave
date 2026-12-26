
"use client";

import { useEffect, useState } from "react";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("yave-cart");

    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        setItems([]);
      }
    }
  }, []);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const delivery = subtotal >= 1999 ? 0 : 60;
  const total = subtotal + delivery;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (items.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: form,
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Could not place your order.");
        return;
      }

      localStorage.removeItem("yave-cart");
      setItems([]);
      setOrderId(result.orderId);
      setMessage(
        "Your order has been saved. Payment is still pending."
      );
    } catch {
      setMessage("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fffafd] text-[#35232d]">
      <header className="bg-[#f5e8ee] px-5 py-8 text-center">
        <a href="/" className="font-serif text-3xl tracking-widest text-[#9e6682]">
          YAVE JEWELS
        </a>
        <h1 className="mt-4 font-serif text-3xl">Checkout</h1>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2">
        <div>
          <h2 className="mb-6 font-serif text-2xl">
            Delivery Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input required name="name" placeholder="Full Name"
              value={form.name} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            <input required name="phone" type="tel" pattern="[0-9]{10}"
              placeholder="10-digit Mobile Number"
              value={form.phone} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            <input required name="email" type="email"
              placeholder="Email Address"
              value={form.email} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            <textarea required name="address"
              placeholder="House / Street Address"
              value={form.address} onChange={handleChange}
              className="min-h-28 w-full border border-pink-200 bg-white p-4" />

            <input required name="city" placeholder="City"
              value={form.city} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            <input required name="state" placeholder="State"
              value={form.state} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            <input required name="pincode" pattern="[0-9]{6}"
              placeholder="6-digit PIN Code"
              value={form.pincode} onChange={handleChange}
              className="w-full border border-pink-200 bg-white p-4" />

            {message && (
              <div className="rounded-lg bg-pink-50 p-4 text-sm">
                {message}
                {orderId !== null && (
                  <p className="mt-2 font-bold">
                    Your Order Number: #{orderId}
                  </p>
                )}
              </div>
            )}

            {orderId === null && (
              <button
                type="submit"
                disabled={items.length === 0 || loading}
                className="w-full bg-[#bd8fa5] py-4 text-white disabled:bg-gray-400"
              >
                {loading ? "Saving Order..." : "PLACE ORDER"}
              </button>
            )}
          </form>
        </div>

        <div className="h-fit bg-[#f5e8ee] p-6">
          <h2 className="mb-6 font-serif text-2xl">Your Order</h2>

          {items.map((item) => (
            <div key={item.id} className="mb-5 flex items-center gap-4 border-b border-pink-200 pb-4">
              <img src={item.image} alt={item.name}
                className="h-20 w-20 object-cover" />
              <div className="flex-1">
                <p className="font-serif">{item.name}</p>
                <p className="mt-1 text-sm text-gray-500">
                  Quantity: {item.quantity}
                </p>
              </div>
              <p>₹{item.price * item.quantity}</p>
            </div>
          ))}

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span><span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{delivery === 0 ? "FREE" : `₹${delivery}`}</span>
            </div>
            <div className="flex justify-between border-t border-pink-300 pt-4 text-xl">
              <span className="font-serif">Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <p className="mt-6 text-xs text-gray-500">
            Free delivery on orders above ₹1,999.
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Payment is not collected on this test checkout.
          </p>
        </div>
      </section>
    </main>
  );
}
