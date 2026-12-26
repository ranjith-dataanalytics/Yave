
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../src/lib/supabase";
import { useRouter } from "next/navigation";

type Order = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string | null;
  state: string | null;
  pincode: string | null;
  items: any[];
  subtotal: number;
  delivery_charge: number;
  total: number;
  payment_status: string;
  order_status: string;
};

export default function ManageOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error } = await supabase
        .from("admins")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (error || !admin) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      await loadOrders();
    }

    checkAdmin();
  }, [router]);

  async function loadOrders() {
    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Error loading orders: " + error.message);
    } else {
      setOrders((data || []) as Order[]);
    }

    setLoading(false);
  }

  async function updateStatus(id: number, status: string) {
    const { error } = await supabase
      .from("orders")
      .update({ order_status: status })
      .eq("id", id);

    if (error) {
      setMessage("Update failed: " + error.message);
      return;
    }

    setMessage("Order status updated!");
    await loadOrders();
  }

  return (
    <main className="min-h-screen bg-pink-50 p-5 md:p-10">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => router.push("/admin")}
          className="text-pink-800 mb-6"
        >
          ← Back to Dashboard
        </button>

        <div className="flex justify-between items-center flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-pink-800">
              Manage Orders
            </h1>
            <p className="text-gray-600 mt-2">
              View customer orders and update delivery status.
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="bg-pink-700 text-white px-5 py-3 rounded-lg"
          >
            Refresh Orders
          </button>
        </div>

        {message && (
          <p className="bg-white p-4 rounded-lg mb-5 text-pink-800">
            {message}
          </p>
        )}

        {loading ? (
          <p className="text-center py-10">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center">
            <h2 className="text-xl font-semibold text-pink-800">
              No Orders Yet
            </h2>
            <p className="text-gray-500 mt-2">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <div className="flex flex-wrap justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-pink-800">
                      Order #{order.id}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className="bg-pink-100 text-pink-800 px-4 py-2 rounded-full text-sm">
                    {order.order_status}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-2">Customer Details</h3>
                    <p>{order.customer_name}</p>
                    <p>{order.phone}</p>
                    <p>{order.email || "No email"}</p>
                    <p>{order.address}</p>
                    <p>
                      {[order.city, order.state, order.pincode]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Order Summary</h3>

                    <div className="space-y-2">
                      {Array.isArray(order.items) &&
                        order.items.map((item: any, index: number) => (
                          <div key={index} className="text-sm">
                            {item.name || item.title || "Product"} ×{" "}
                            {item.quantity || 1}
                          </div>
                        ))}
                    </div>

                    <div className="border-t mt-3 pt-3 space-y-1">
                      <p>Subtotal: ₹{Number(order.subtotal).toFixed(2)}</p>
                      <p>Delivery: ₹{Number(order.delivery_charge).toFixed(2)}</p>
                      <p className="font-bold text-lg">
                        Total: ₹{Number(order.total).toFixed(2)}
                      </p>
                      <p className="text-sm">
                        Payment: {order.payment_status}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t pt-5">
                  <label className="block font-medium mb-2">
                    Update Order Status
                  </label>

                  <select
                    value={order.order_status}
                    onChange={(e) =>
                      updateStatus(order.id, e.target.value)
                    }
                    className="border rounded-lg p-3 w-full md:w-64"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
