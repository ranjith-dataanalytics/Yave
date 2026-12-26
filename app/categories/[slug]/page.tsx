
import { Suspense } from "react";
import CategoryClient from "./CategoryClient";

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fffafd] flex items-center justify-center">
          Loading collection...
        </main>
      }
    >
      <CategoryClient />
    </Suspense>
  );
}
