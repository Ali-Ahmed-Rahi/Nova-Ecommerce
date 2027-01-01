"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/services/apiError";
import { useGetCategoriesQuery } from "@/services/categoryApi";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from "@/services/productApi";
import type { Product } from "@/types";

const formatMoney = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminProductsPage() {
  const { data, isLoading, isError } = useGetProductsQuery({ limit: 100 });
  const { data: categoryResponse } = useGetCategoriesQuery();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const products = useMemo(() => data?.data ?? [], [data]);
  const categories = categoryResponse?.data ?? [];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(needle) ||
        product.sku.toLowerCase().includes(needle) ||
        product.category.toLowerCase().includes(needle),
    );
  }, [products, query]);

  const saveProduct = async (
    event: FormEvent<HTMLFormElement>,
    product?: Product,
  ) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name")).trim(),
      slug: String(formData.get("slug")).trim(),
      price: Number(formData.get("price")),
      sku: String(formData.get("sku")).trim(),
      categoryId: String(formData.get("categoryId")),
      description: String(formData.get("description")).trim(),
      shortDescription: String(formData.get("shortDescription")).trim(),
    };

    try {
      if (product) {
        await updateProduct({ id: product.id, changes: payload }).unwrap();
        setEditingProduct(null);
        setNotice(`Updated “${payload.name}”.`);
      } else {
        await createProduct(payload).unwrap();
        setCreateOpen(false);
        setNotice(`Added “${payload.name}” to the catalog.`);
      }
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Could not save this product."),
      );
    }
  };

  const removeProduct = async (product: Product) => {
    setError(null);
    setNotice(null);
    try {
      await deleteProduct(product.id).unwrap();
      setDeletingId(null);
      if (editingProduct?.id === product.id) setEditingProduct(null);
      setNotice(`Deleted “${product.name}”.`);
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Could not delete this product."),
      );
    }
  };

  const productForm = (product?: Product) => (
    <form
      onSubmit={(event) => void saveProduct(event, product)}
      className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 md:grid-cols-2"
    >
      <div className="md:col-span-2">
        <p className="text-sm font-semibold text-zinc-950">
          {product ? `Edit “${product.name}”` : "New product"}
        </p>
        <p className="text-xs text-zinc-500">
          Required fields are marked by the browser validation.
        </p>
      </div>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Name</span>
        <Input
          name="name"
          required
          minLength={2}
          defaultValue={product?.name}
          placeholder="Product name"
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Slug</span>
        <Input
          name="slug"
          required
          minLength={2}
          defaultValue={product?.slug}
          placeholder="product-slug"
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Price</span>
        <Input
          name="price"
          type="number"
          min="0"
          step="0.01"
          required
          defaultValue={product?.price}
          placeholder="0.00"
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">SKU</span>
        <Input
          name="sku"
          required
          minLength={2}
          defaultValue={product?.sku}
          placeholder="SKU"
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Category</span>
        <select
          name="categoryId"
          required
          defaultValue={
            categories.find((category) => category.name === product?.category)
              ?.id ?? ""
          }
          className="h-11 w-full rounded-full border border-zinc-300 bg-white px-4 text-sm"
        >
          <option value="" disabled>
            Select a category
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Short description</span>
        <Input
          name="shortDescription"
          defaultValue={product?.shortDescription}
          placeholder="One-line summary"
        />
      </label>
      <label className="space-y-1 text-sm md:col-span-2">
        <span className="text-zinc-600">Description</span>
        <Input
          name="description"
          defaultValue={product?.description}
          placeholder="Full description"
        />
      </label>
      {categories.length === 0 ? (
        <p className="text-xs text-amber-600 md:col-span-2">
          Create a category first before adding products.
        </p>
      ) : null}
      <div className="flex gap-2 md:col-span-2">
        <Button
          type="submit"
          disabled={isCreating || isUpdating || categories.length === 0}
        >
          {isCreating || isUpdating
            ? "Saving..."
            : product
              ? "Save changes"
              : "Create product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setCreateOpen(false);
            setEditingProduct(null);
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            Catalog
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">
            Products
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {products.length} product{products.length === 1 ? "" : "s"} in the
            store.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setCreateOpen((open) => !open);
            setEditingProduct(null);
            setError(null);
            setNotice(null);
          }}
        >
          <Plus className="h-4 w-4" />
          {createOpen ? "Close form" : "Add product"}
        </Button>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {notice}
        </p>
      ) : null}

      {createOpen ? productForm() : null}

      <Card className="border-zinc-200 bg-white">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Product catalog</CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, SKU, category"
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-zinc-500">Loading products...</p>
          ) : null}
          {isError ? (
            <p role="alert" className="text-sm text-red-600">
              Could not load products from the backend.
            </p>
          ) : null}
          {!isLoading && !isError && filtered.length === 0 ? (
            <p className="text-sm text-zinc-500">
              {products.length === 0
                ? "No products yet. Add your first one."
                : "No products match your search."}
            </p>
          ) : null}

          {filtered.map((product) => (
            <div
              key={product.id}
              className="rounded-2xl border border-zinc-200"
            >
              {editingProduct?.id === product.id ? (
                <div className="p-3">{productForm(product)}</div>
              ) : (
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-zinc-950">
                        {product.name}
                      </p>
                      {product.stock <= 5 ? (
                        <Badge variant="warning">Low stock</Badge>
                      ) : (
                        <Badge variant="success">In stock</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-zinc-500">
                      {product.category || "Uncategorised"} · {product.stock} in
                      stock · SKU {product.sku}
                    </p>
                    <p className="mt-1 text-sm font-medium text-zinc-700">
                      {formatMoney(product.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingProduct(product);
                        setCreateOpen(false);
                        setDeletingId(null);
                        setError(null);
                        setNotice(null);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    {deletingId === product.id ? (
                      <>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() => void removeProduct(product)}
                        >
                          {isDeleting ? "Deleting..." : "Confirm delete"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingId(null)}
                        >
                          Keep
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeletingId(product.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
