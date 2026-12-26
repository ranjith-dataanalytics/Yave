
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../src/lib/supabase";

type Stats = {
  totalOrders: number;
  paidRevenue: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalProducts: number;
  lowStockProducts: number;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState("");

  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    paidRevenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalProducts: 0,
    lowStockProducts: 0,
  });

  async function loadStats() {
    setLoadingStats(true);
    setError("");

    try {
      const [
        ordersResult,
        productsResult,
        lowStockResult,
      ] = await Promise.all([
        supabase
          .from("orders")
          .select("total, payment_status, order_status"),

        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),

        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true)
          .lte("stock", 5),
      ]);

      if (ordersResult.error) throw ordersResult.error;
      if (productsResult.error) throw productsResult.error;
      if (lowStockResult.error) throw lowStockResult.error;

      const orders = ordersResult.data || [];

      const paidRevenue = orders
        .filter(
          (order) =>
            order.payment_status?.toLowerCase() === "paid"
        )
        .reduce(
          (sum, order) => sum + Number(order.total || 0),
          0
        );

      setStats({
        totalOrders: orders.length,
        paidRevenue,
        pendingOrders: orders.filter(
          (order) =>
            order.order_status?.toLowerCase() === "pending"
        ).length,
        deliveredOrders: orders.filter(
          (order) =>
            order.order_status?.toLowerCase() === "delivered"
        ).length,
        totalProducts: productsResult.count || 0,
        lowStockProducts: lowStockResult.count || 0,
      });
    } catch (err) {
      console.error("Dashboard statistics error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load dashboard statistics."
      );
    } finally {
      setLoadingStats(false);
    }
  }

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

      setEmail(user.email || "");
      setChecking(false);
      await loadStats();
    }

    checkAdmin();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      description: "All customer orders",
    },
    {
      title: "Paid Revenue",
      value: `₹${stats.paidRevenue.toLocaleString("en-IN")}`,
      description: "Successfully paid orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      description: "Awaiting processing",
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredOrders,
      description: "Successfully delivered",
    },
    {
      title: "Active Products",
      value: stats.totalProducts,
      description: "Products visible in store",
    },
    {
      title: "Low Stock",
      value: stats.lowStockProducts,
      description: "Products with 5 or fewer items",
    },
  ];

  if (checking) {
    return (
      <main className="p-10 text-center">
        Checking admin access...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-pink-50 p-6 md:p-10">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-pink-800">
            YAVE JEWELS
          </h1>
          <p className="text-gray-600">Admin Dashboard</p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-pink-700 px-5 py-2 text-white"
        >
          Logout
        </button>
      </header>

      <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold">
          Welcome, Admin!
        </h2>
        <p className="text-gray-600">{email}</p>
      </section>

      <section className="mb-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-pink-900">
            Store Overview
          </h2>

          <button
            onClick={loadStats}
            disabled={loadingStats}
            className="rounded-lg bg-pink-700 px-5 py-2 text-white disabled:opacity-50"
          >
            {loadingStats ? "Refreshing..." : "Refresh Statistics"}
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Statistics error: {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-pink-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {card.title}
              </p>

              <p className="mt-3 text-3xl font-bold text-pink-800">
                {loadingStats ? "..." : card.value}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <button
          onClick={() => router.push("/admin/products")}
          className="rounded-xl bg-white p-8 text-left shadow-sm hover:shadow-md"
        >
          <h3 className="text-xl font-bold text-pink-800">
            Add Product
          </h3>
          <p className="mt-2 text-gray-500">
            Upload jewellery and product details
          </p>
        </button>

        <button
          onClick={() => router.push("/admin/manage-products")}
          className="rounded-xl bg-white p-8 text-left shadow-sm hover:shadow-md"
        >
          <h3 className="text-xl font-bold text-pink-800">
            Manage Products
          </h3>
          <p className="mt-2 text-gray-500">
            Edit or delete existing products
          </p>
        </button>

        <button
          onClick={() => router.push("/admin/orders")}
          className="rounded-xl bg-white p-8 text-left shadow-sm hover:shadow-md"
        >
          <h3 className="text-xl font-bold text-pink-800">
            Orders
          </h3>
          <p className="mt-2 text-gray-500">
            View customer orders
          </p>
        </button>
        <button
  onClick={() => router.push("/admin/customers")}
  className="rounded-xl bg-white p-8 text-left shadow-sm hover:shadow-md"
>
  <h3 className="text-xl font-bold text-pink-800">
    Customers
  </h3>
  <p className="mt-2 text-gray-500">
    View customer details and order history
  </p>
</button>
      </section>
    </main>
  );
}
