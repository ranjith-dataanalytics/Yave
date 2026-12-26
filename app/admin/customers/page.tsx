
"use client";

import { useEffect, useMemo, useState } from "react";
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
  total: number;
  payment_status: string;
  order_status: string;
};

type Customer = {
  key: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  totalOrders: number;
  totalValue: number;
  latestOrder: string;
  orders: Order[];
};

export default function ManageCustomers() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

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

      await loadCustomers();
    }

    checkAdmin();
  }, [router]);

  async function loadCustomers() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load customers: " + error.message);
    } else {
      setOrders((data || []) as Order[]);
    }

    setLoading(false);
  }

  const customers = useMemo(() => {
    const grouped = new Map<string, Customer>();

    for (const order of orders) {
      const phone = (order.phone || "").trim();
      const email = (order.email || "").trim().toLowerCase();

      // Use phone as the primary customer identifier.
      const key = phone || email || `order-${order.id}`;

      const existing = grouped.get(key);

      if (existing) {
        existing.totalOrders += 1;
        existing.totalValue += Number(order.total || 0);
        existing.orders.push(order);
      } else {
        grouped.set(key, {
          key,
          name: order.customer_name,
          phone,
          email,
          address: order.address || "",
          city: order.city || "",
          state: order.state || "",
          pincode: order.pincode || "",
          totalOrders: 1,
          totalValue: Number(order.total || 0),
          latestOrder: order.created_at,
          orders: [order],
        });
      }
    }

    return Array.from(grouped.values());
  }, [orders]);

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      customer.name.toLowerCase().includes(term) ||
      customer.phone.includes(term) ||
      customer.email.includes(term)
    );
  });

  return (
    <main className="min-h-screen bg-pink-50 p-5 md:p-10">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => router.push("/admin")}
          className="mb-6 text-pink-800"
        >
          ← Back to Dashboard
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-pink-800">
              Customer Management
            </h1>
            <p className="mt-2 text-gray-600">
              View customer details and order history.
            </p>
          </div>

          <button
            onClick={loadCustomers}
            className="rounded-lg bg-pink-700 px-5 py-3 text-white"
          >
            Refresh Customers
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Customers</p>
            <p className="mt-2 text-3xl font-bold text-pink-800">
              {customers.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Orders</p>
            <p className="mt-2 text-3xl font-bold text-pink-800">
              {orders.length}
            </p>
          </div>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name, phone or email..."
          className="mb-6 w-full rounded-lg border border-pink-200 bg-white p-4 outline-none focus:border-pink-500"
        />

        {message && (
          <p className="mb-5 rounded-lg bg-white p-4 text-red-600">
            {message}
          </p>
        )}

        {loading ? (
          <p className="py-10 text-center">Loading customers...</p>
        ) : filteredCustomers.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-pink-800">
              No Customers Found
            </h2>
            <p className="mt-2 text-gray-500">
              Customers will appear here after placing orders.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.key}
                className="rounded-xl bg-white p-5 shadow-sm md:p-6"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-pink-800">
                      {customer.name}
                    </h2>
                    <p className="mt-2">{customer.phone}</p>
                    <p className="text-sm text-gray-500">
                      {customer.email || "No email"}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-sm text-gray-500">
                      Total Orders
                    </p>
                    <p className="text-2xl font-bold text-pink-800">
                      {customer.totalOrders}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Order Value: ₹
                      {customer.totalValue.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-pink-100 pt-4">
                  <h3 className="mb-2 font-semibold">
                    Delivery Address
                  </h3>

                  <p className="text-sm text-gray-600">
                    {customer.address}
                  </p>

                  <p className="text-sm text-gray-600">
                    {[
                      customer.city,
                      customer.state,
                      customer.pincode,
                    ].filter(Boolean).join(", ")}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    Latest Order:{" "}
                    {new Date(customer.latestOrder).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() =>
                    setExpandedCustomer(
                      expandedCustomer === customer.key
                        ? null
                        : customer.key
                    )
                  }
                  className="mt-5 rounded-lg border border-pink-300 px-5 py-3 text-sm text-pink-800 hover:bg-pink-50"
                >
                  {expandedCustomer === customer.key
                    ? "Hide Order History"
                    : "View Order History"}
                </button>

                {expandedCustomer === customer.key && (
                  <div className="mt-5 space-y-4 border-t border-pink-100 pt-5">
                    <h3 className="font-semibold text-pink-800">
                      Customer Order History
                    </h3>

                    {customer.orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-lg bg-pink-50 p-4"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold">
                            Order #{order.id}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="mt-3 space-y-2 text-sm">
                          {Array.isArray(order.items) &&
                            order.items.map((item: any, index: number) => (
                              <p key={index}>
                                {item.name || "Product"} × {item.quantity || 1}
                              </p>
                            ))}
                        </div>

                        <p className="mt-3 font-semibold">
                          Total: ₹{Number(order.total).toFixed(2)}
                        </p>

                        <p className="mt-1 text-sm">
                          Order Status: {order.order_status}
                        </p>

                        <p className="text-sm">
                          Payment Status: {order.payment_status}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
