
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../src/lib/supabase";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  stock: number;
  category: string;
  subcategory: string | null;
};

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

const antiTarnishedCategories = [
  { name: "Hair Tiara" },
  {
    name: "Chain",
    items: ["Pendant Chains", "Layered Chains", "Necklace", "Invisible Chain"],
  },
  {
    name: "Earring",
    items: [
      "Stud", "Hoops", "Drop Earring", "Ear Cuffs",
      "Ear Climbers", "Bhugadi", "Nose Cuff", "2nd Stud",
    ],
  },
  {
    name: "Bracelets & Bangles",
    items: ["Kada Bracelet", "Chain Bracelet", "Cuff Bracelet"],
  },
  { name: "Nose Pin", items: ["Ring Type", "Press-on Type"] },
  { name: "Hip Chain" },
  { name: "Toe Ring" },
  { name: "Ring", items: ["Couple Ring", "Combo Ring"] },
];

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();

  const slug = String(params.slug);
  const isAntiTarnished = slug === "anti-tarnished-jewels";

  const title = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const categories = isAntiTarnished
    ? antiTarnishedCategories
    : [{ name: "All Products" }];

  const [activeCategory, setActiveCategory] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const currentCategory = categories[activeCategory] || categories[0];

  useEffect(() => {
    const saved = localStorage.getItem("yave-cart");

    if (saved) {
      try {
        const cart: CartItem[] = JSON.parse(saved);
        setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
      } catch {
        localStorage.removeItem("yave-cart");
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setMessage("");
      setProducts([]);

      let query = supabase
        .from("products")
        .select("id, name, description, price, image_url, stock, category, subcategory")
        .eq("category", slug)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (isAntiTarnished && currentCategory.name !== "All Products") {
        if (currentCategory.name === "Hair Tiara" ||
            currentCategory.name === "Hip Chain" ||
            currentCategory.name === "Toe Ring") {
          query = query.eq("subcategory", currentCategory.name);
        } else {
          // Show products belonging to this subcategory group.
          query = query.in(
            "subcategory",
            currentCategory.items || [currentCategory.name]
          );
        }
      }

      const { data, error } = await query;

      if (cancelled) return;

      if (error) {
        setMessage("Could not load products. Please try again.");
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [slug, activeCategory, isAntiTarnished]);

  function saveProductToCart(product: Product, quantity: number) {
    const saved: CartItem[] = JSON.parse(
      localStorage.getItem("yave-cart") || "[]"
    );

    const existing = saved.find(
      (item) => item.id === String(product.id)
    );

    const currentQuantity = existing?.quantity || 0;

    if (currentQuantity + quantity > product.stock) {
      setMessage("Sorry, stock limit reached!");
      return false;
    }

    if (existing) {
      existing.quantity += quantity;
    } else {
      saved.push({
        id: String(product.id),
        name: product.name,
        price: Number(product.price),
        image: product.image_url || "",
        quantity,
      });
    }

    localStorage.setItem("yave-cart", JSON.stringify(saved));

    setCartCount(
      saved.reduce((sum, item) => sum + item.quantity, 0)
    );

    return true;
  }

  function addToCart() {
    if (!selectedProduct || selectedQuantity > selectedProduct.stock) return;

    const added = saveProductToCart(selectedProduct, selectedQuantity);

    if (added) {
      setMessage("Successfully added to cart!");
    }
  }

  function buyNow() {
    if (!selectedProduct) return;

    const added = saveProductToCart(selectedProduct, selectedQuantity);

    if (added) {
      router.push("/checkout");
    }
  }

  return (
    <main className="min-h-screen bg-[#fffafd] text-[#35232d]">

      <div className="bg-[#bd8fa5] py-3 text-center text-sm tracking-widest text-white">
        ✧ WELCOME TO YAVE JEWELS ✧
      </div>

      <header className="sticky top-0 z-40 border-b border-pink-100 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a href="/" className="font-serif text-3xl tracking-widest text-[#9e6682]">
            YAVE
          </a>

          <a href="/cart" className="text-sm">
            ♧ CART ({cartCount})
          </a>
        </div>
      </header>

      <section className="bg-[#f5e8ee] px-5 py-9 text-center">
        <a href="/" className="text-xs tracking-widest text-[#9e6682]">
          HOME / COLLECTION
        </a>

        <h1 className="mt-4 font-serif text-3xl md:text-4xl">
          {title}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Explore our beautiful jewellery collection
        </p>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-8 md:flex-row md:px-8">

        <aside className="w-full md:w-56 md:shrink-0">
          <h2 className="mb-4 font-serif text-xl">
            Shop By Category
          </h2>

          <div className="flex gap-2 overflow-x-auto pb-3 md:flex-col md:overflow-visible">
            {categories.map((category, index) => (
              <button
                key={category.name}
                onClick={() => {
                  setActiveCategory(index);
                  setSelectedProduct(null);
                }}
                className={`shrink-0 border px-4 py-3 text-left text-sm ${
                  activeCategory === index
                    ? "border-[#bd8fa5] bg-[#f5e8ee] text-[#89536e]"
                    : "border-[#eee0e7] bg-white hover:bg-[#fff5f9]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-2xl">
              {currentCategory.name}
            </h2>

            <span className="text-xs text-gray-500">
              {products.length} Products
            </span>
          </div>

          {loading ? (
            <p className="py-16 text-center text-gray-500">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="py-16 text-center text-gray-500">
              {message || "No products available in this collection yet."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedProduct(item);
                    setSelectedQuantity(1);
                    setMessage("");
                  }}
                  className="text-left"
                >
                  <div className="overflow-hidden bg-[#f5e8ee]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="aspect-square w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-square items-center justify-center text-sm text-gray-400">
                        No image
                      </div>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-base">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#9e6682]">
                    ₹{item.price}
                  </p>

                  <p className="mt-2 text-xs underline">
                    View Details
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white p-5 md:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-3 text-3xl"
            >
              ×
            </button>

            <div className="grid gap-6 md:grid-cols-2">
              {selectedProduct.image_url ? (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.name}
                  className="max-h-96 w-full object-cover"
                />
              ) : (
                <div className="flex min-h-64 items-center justify-center bg-[#f5e8ee]">
                  No image
                </div>
              )}

              <div className="flex flex-col justify-center">
                <p className="text-xs tracking-widest text-[#9e6682]">
                  YAVE JEWELS
                </p>

                <h2 className="mt-4 font-serif text-3xl">
                  {selectedProduct.name}
                </h2>

                <p className="mt-4 text-xl text-[#9e6682]">
                  ₹{selectedProduct.price}
                </p>

                <p className="mt-5 text-sm leading-7 text-gray-600">
                  {selectedProduct.description}
                </p>

                <p className="mt-4 text-sm text-green-700">
                  {selectedProduct.stock > 0
                    ? `${selectedProduct.stock} pieces available`
                    : "Out of Stock"}
                </p>

                <div className="mt-5 flex items-center gap-5">
                  <button
                    onClick={() =>
                      setSelectedQuantity(Math.max(1, selectedQuantity - 1))
                    }
                    className="border px-4 py-2"
                  >
                    −
                  </button>

                  <span>{selectedQuantity}</span>

                  <button
                    onClick={() =>
                      setSelectedQuantity(
                        Math.min(selectedProduct.stock, selectedQuantity + 1)
                      )
                    }
                    disabled={selectedQuantity >= selectedProduct.stock}
                    className="border px-4 py-2"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={addToCart}
                  disabled={selectedProduct.stock === 0}
                  className="mt-7 w-full bg-[#bd8fa5] py-4 text-white disabled:bg-gray-400"
                >
                  {selectedProduct.stock === 0 ? "OUT OF STOCK" : "ADD TO CART"}
                </button>

                <button
                  onClick={buyNow}
                  disabled={selectedProduct.stock === 0}
                  className="mt-3 border border-[#bd8fa5] py-4 disabled:opacity-50"
                >
                  BUY NOW
                </button>

                {message && (
                  <p className="mt-4 text-center text-sm text-[#9e6682]">
                    {message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-10 bg-[#f5e8ee] py-8 text-center">
        <h2 className="font-serif text-2xl tracking-widest text-[#9e6682]">
          YAVE JEWELS
        </h2>
        <p className="mt-3 text-xs text-gray-500">
          Timeless Beauty · Unique Style
        </p>
      </footer>

    </main>
  );
}
