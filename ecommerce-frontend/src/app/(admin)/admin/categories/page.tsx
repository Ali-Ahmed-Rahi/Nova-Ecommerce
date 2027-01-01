"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/services/apiError";
import {
  useCreateCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/services/categoryApi";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const { data, isLoading, isError } = useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreating }] =
    useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const categories = data?.data ?? [];

  const saveCategory = async (
    event: FormEvent<HTMLFormElement>,
    id?: string,
  ) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const formData = new FormData(event.currentTarget);
    const values = {
      name: String(formData.get("name")).trim(),
      slug: String(formData.get("slug")).trim(),
      description: String(formData.get("description")).trim(),
    };

    try {
      if (id) {
        await updateCategory({ id, changes: values }).unwrap();
        setEditingCategory(null);
        setNotice(`Updated “${values.name}”.`);
      } else {
        await createCategory(values).unwrap();
        setCreateOpen(false);
        setNotice(`Added “${values.name}”.`);
      }
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Could not save this category."),
      );
    }
  };

  const categoryForm = (category?: Category) => (
    <form
      onSubmit={(event) => void saveCategory(event, category?.id)}
      className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 md:grid-cols-4"
    >
      <div className="md:col-span-4">
        <p className="text-sm font-semibold text-zinc-950">
          {category ? `Edit “${category.name}”` : "New category"}
        </p>
      </div>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Name</span>
        <Input
          name="name"
          required
          minLength={2}
          defaultValue={category?.name}
          placeholder="Category name"
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="text-zinc-600">Slug</span>
        <Input
          name="slug"
          required
          minLength={2}
          defaultValue={category?.slug}
          placeholder="category-slug"
        />
      </label>
      <label className="space-y-1 text-sm md:col-span-2">
        <span className="text-zinc-600">Description</span>
        <Input
          name="description"
          defaultValue={category?.description}
          placeholder="Short description"
        />
      </label>
      <div className="flex gap-2 md:col-span-4">
        <Button type="submit" disabled={isCreating || isUpdating}>
          {isCreating || isUpdating
            ? "Saving..."
            : category
              ? "Save changes"
              : "Create category"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setCreateOpen(false);
            setEditingCategory(null);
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
            Categories
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {categories.length} collection{categories.length === 1 ? "" : "s"}.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setCreateOpen((open) => !open);
            setEditingCategory(null);
            setError(null);
            setNotice(null);
          }}
        >
          <Plus className="h-4 w-4" />
          {createOpen ? "Close form" : "Add category"}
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

      {createOpen ? categoryForm() : null}

      <Card className="border-zinc-200 bg-white">
        <CardHeader>
          <CardTitle>Category list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-zinc-500">Loading categories...</p>
          ) : null}
          {isError ? (
            <p role="alert" className="text-sm text-red-600">
              Could not load categories from the backend.
            </p>
          ) : null}
          {!isLoading && !isError && categories.length === 0 ? (
            <p className="text-sm text-zinc-500">No categories yet.</p>
          ) : null}

          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-zinc-200"
            >
              {editingCategory?.id === category.id ? (
                <div className="p-3">{categoryForm(category)}</div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-950">{category.name}</p>
                    <p className="text-sm text-zinc-500">
                      {category.description || "No description"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingCategory(category);
                      setCreateOpen(false);
                      setError(null);
                      setNotice(null);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
