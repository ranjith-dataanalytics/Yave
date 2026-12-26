
"use client";

import { useState } from "react";
import { supabase } from "../../../src/lib/supabase";
import { useRouter } from "next/navigation";

export default function AddProduct() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("antique-jewels");
  const [subcategory, setSubcategory] = useState("");
  const [stock, setStock] = useState("0");
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const categories = [
    "antique-jewels",
    "anti-tarnished-jewels",
    "fashion-jewels",
    "baby-jewels",
    "hair-accessories",
  ];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        setMessage("Please log in again.");
        return;
      }

      let imageUrl = "";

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

      const { error } = await supabase.from("products").insert({
        name,
        description,
        price: Number(price),
        category,
        subcategory,
        stock: Number(stock),
        image_url: imageUrl,
        is_active: true,
      });

      if (error) {
        setMessage("Product save failed: " + error.message);
        return;
      }

      setMessage("Product added successfully!");

      setName("");
      setDescription("");
      setPrice("");
      setSubcategory("");
      setStock("0");
      setImage(null);

      const fileInput = document.getElementById(
        "product-image"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-pink-50 p-5 md:p-10">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.push("/admin")}
          className="text-pink-800 mb-6"
        >
          ← Back to Dashboard
        </button>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 md:p-10"
        >
          <h1 className="text-3xl font-bold text-pink-800 mb-2">
            Add New Product
          </h1>

          <p className="text-gray-500 mb-8">
            Add jewellery details to your store
          </p>

          <label className="block font-medium mb-2">Product Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
            placeholder="Enter product name"
          />

          <label className="block font-medium mb-2">Description</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
            rows={4}
            placeholder="Enter product description"
          />

          <label className="block font-medium mb-2">Price (₹)</label>
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
            placeholder="Enter price"
          />

          <label className="block font-medium mb-2">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("-", " ")}
              </option>
            ))}
          </select>

          <label className="block font-medium mb-2">Subcategory</label>
          <input
            required
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
            placeholder="Example: Pendant Chains"
          />

          <label className="block font-medium mb-2">Available Stock</label>
          <input
            required
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full border rounded-lg p-3 mb-5"
          />

          <label className="block font-medium mb-2">Product Image</label>
          <input
            id="product-image"
            required
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="w-full border rounded-lg p-3 mb-6"
          />

          {message && (
            <p className="mb-5 text-sm font-medium text-pink-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-700 text-white rounded-lg p-4 hover:bg-pink-800 disabled:opacity-50"
          >
            {loading ? "Saving Product..." : "Save Product"}
          </button>
        </form>
      </div>
    </main>
  );
}
