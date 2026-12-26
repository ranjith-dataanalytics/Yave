
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../src/lib/supabase";
import { useRouter } from "next/navigation";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  subcategory: string | null;
  image_url: string | null;
  stock: number;
  is_active: boolean;
};

export default function ManageProducts() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [stock, setStock] = useState("0");
  const [image, setImage] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState("");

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

      await loadProducts();
    }

    checkAdmin();
  }, [router]);

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load products: " + error.message);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || "");
    setPrice(String(product.price));
    setCategory(product.category);
    setSubcategory(product.subcategory || "");
    setStock(String(product.stock));
    setCurrentImage(product.image_url || "");
    setImage(null);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setImage(null);
    setMessage("");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Please log in again.");
        return;
      }

      let imageUrl = currentImage;

      if (image) {
        const extension = image.name.split(".").pop();
        const filePath = `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("jewellery-images")
          .upload(filePath, image);

        if (uploadError) {
          setMessage("Image upload failed: " + uploadError.message);
          return;
        }

        const { data } = supabase.storage
          .from("jewellery-images")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const productData = {
        name,
        description,
        price: Number(price),
        category,
        subcategory,
        stock: Number(stock),
        image_url: imageUrl,
      };

      const { error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingId);

      if (error) {
        setMessage("Update failed: " + error.message);
        return;
      }

      setMessage("Product updated successfully!");
      setEditingId(null);
      setImage(null);
      await loadProducts();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setMessage("Delete failed: " + error.message);
      return;
    }

    setMessage("Product deleted successfully!");
    if (editingId === product.id) setEditingId(null);
    await loadProducts();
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

        <h1 className="text-3xl font-bold text-pink-800 mb-2">
          Manage Products
        </h1>

        <p className="text-gray-600 mb-8">
          View, edit and delete your jewellery products.
        </p>

        {message && (
          <p className="bg-white p-4 rounded-lg mb-5 text-pink-800">
            {message}
          </p>
        )}

        {editingId !== null && (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl shadow p-6 mb-8"
          >
            <h2 className="text-xl font-bold text-pink-800 mb-5">
              Edit Product
            </h2>

            <label className="block mb-2">Product Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <label className="block mb-2">Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
              rows={3}
            />

            <label className="block mb-2">Price (₹)</label>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <label className="block mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            >
              <option value="antique-jewels">Antique Jewels</option>
              <option value="anti-tarnished-jewels">Anti-Tarnished Jewels</option>
              <option value="fashion-jewels">Fashion Jewels</option>
              <option value="baby-jewels">Baby Jewels</option>
              <option value="hair-accessories">Hair Accessories</option>
            </select>

            <label className="block mb-2">Subcategory</label>
            <input
              required
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <label className="block mb-2">Available Stock</label>
            <input
              required
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            {currentImage && (
              <div className="mb-4">
                <p className="mb-2">Current Image</p>
                <img
                  src={currentImage}
                  alt={name}
                  className="w-32 h-32 object-cover rounded-lg"
                />
              </div>
            )}

            <label className="block mb-2">Replace Image (optional)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full border rounded-lg p-3 mb-5"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-pink-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
              >
                {saving ? "Saving..." : "Update Product"}
              </button>

              <button
                type="button"
                onClick={cancelEdit}
                className="bg-gray-200 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="text-center py-10">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="bg-white rounded-xl p-8 text-center">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden"
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-56 object-cover"
                  />
                ) : (
                  <div className="w-full h-56 bg-pink-100 flex items-center justify-center">
                    No Image
                  </div>
                )}

                <div className="p-5">
                  <h3 className="font-bold text-lg text-pink-800">
                    {product.name}
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    {product.category} / {product.subcategory}
                  </p>

                  <p className="font-semibold mt-3">
                    ₹{Number(product.price).toFixed(2)}
                  </p>

                  <p className="text-sm text-gray-600 mt-1">
                    Stock: {product.stock}
                  </p>

                  <div className="flex gap-2 mt-5">
                    <button
                      onClick={() => startEdit(product)}
                      className="flex-1 bg-pink-100 text-pink-800 py-2 rounded-lg"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteProduct(product)}
                      className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
