"use client";

import Image from "next/image";
import Link from "next/link";

import { useGetCategoriesQuery } from "@/services/categoryApi";

export function CategoryHighlights() {
  const { data, isLoading, isError } = useGetCategoriesQuery();
  const categories = data?.data ?? [];

  if (isLoading) return <p>Loading categories...</p>;
  if (isError) return <p role="alert">Could not load categories from the store.</p>;
  if (categories.length === 0) return <p>No categories are available right now.</p>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/shop?category=${category.slug}`}
          className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="relative aspect-4/3 w-full overflow-hidden bg-zinc-100">
            <Image
              src={category.image || "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80"}
              alt={category.name}
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">Collection</p>
            <h3 className="text-base font-semibold leading-snug text-zinc-900">{category.name}</h3>
            {category.description ? (
              <p className="line-clamp-2 text-sm leading-5 text-zinc-600">
                {category.description}
              </p>
            ) : null}
          </div>
        </Link>
      ))}
    </div>
  );
}
