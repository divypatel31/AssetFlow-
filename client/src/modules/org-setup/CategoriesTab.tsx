// client/src/pages/OrganizationSetup/CategoriesTab.tsx
import { useEffect, useState } from 'react';
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import * as api from '../../api/organization';
import type { AssetCategory } from '../../api/organization';
import { Modal, Field, inputCls } from '../../components/org/Modal';
import { ConfirmDialog } from '../../components/org/ConfirmDialog';
import { TableSkeleton, EmptyState } from '../../components/org/TableParts';
import { useToast } from '../../components/org/Toast';

interface CategoryForm {
  name: string;
  warrantyMonths: string;
}
const emptyForm: CategoryForm = { name: '', warrantyMonths: '' };

export function CategoriesTab() {
  const { pushToast } = useToast();

  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssetCategory | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AssetCategory | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const load = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
    } catch {
      pushToast('Could not load categories.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };
  const openEdit = (cat: AssetCategory) => {
    setEditing(cat);
    setForm({ name: cat.name, warrantyMonths: cat.warrantyMonths?.toString() ?? '' });
    setModalOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    const warrantyMonths = form.warrantyMonths === '' ? null : Number(form.warrantyMonths);
    try {
      if (editing) {
        await api.updateCategory(editing.id, { name: form.name.trim(), warrantyMonths });
        pushToast(`"${form.name.trim()}" was updated.`);
      } else {
        await api.createCategory({ name: form.name.trim(), warrantyMonths });
        pushToast(`"${form.name.trim()}" was created.`);
      }
      setModalOpen(false);
      await load();
    } catch (err: any) {
      pushToast(err?.data?.error ?? 'Something went wrong. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Delete always goes to the backend first — asset counts can change
  // between page loads, so the client never assumes it's safe on its own.
  const requestDelete = (cat: AssetCategory) => setDeleteTarget(cat);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletePending(true);
    try {
      await api.deleteCategory(deleteTarget.id);
      pushToast(`"${deleteTarget.name}" was deleted.`);
      setDeleteTarget(null);
      await load();
    } catch (err: any) {
      // 409 from deleteCategory carries the "N assets reference this
      // category" message — show it verbatim rather than a generic error.
      pushToast(err?.data?.error ?? 'Could not delete this category.', 'error');
      setDeleteTarget(null);
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <>
      <div className="shadow-sm rounded-2xl bg-white border-neutral-200 border-1 border-solid p-6">
        <div className="flex justify-between items-start gap-6 flex-wrap">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-lg leading-7">Asset Category Management</h2>
              <span className="font-medium rounded-full bg-neutral-100 text-neutral-900 text-xs leading-4 px-2.5 py-1">
                Reference data
              </span>
            </div>
            <p className="max-w-2xl text-neutral-500 text-sm leading-5">
              Manage reusable asset categories and warranty defaults. Deletion is blocked when assets already
              reference a category.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex shadow-sm font-medium rounded-xl bg-neutral-900 text-neutral-50 text-sm leading-5 px-4 py-2 items-center gap-2"
          >
            <Plus className="size-4" />
            Add Category
          </button>
        </div>

        <div className="rounded-2xl border-neutral-200 border-1 border-solid mt-6 overflow-hidden">
          <div className="grid grid-cols-[1.6fr_1fr_0.8fr_0.8fr] font-medium uppercase bg-neutral-100/40 text-neutral-500 text-xs leading-4 tracking-wide border-neutral-200 border-t-0 border-r-0 border-b-1 border-l-0 border-solid px-5 py-3 gap-4">
            <div>Category Name</div>
            <div>Warranty Period</div>
            <div>Asset Count</div>
            <div className="text-right">Actions</div>
          </div>

          {loading ? (
            <TableSkeleton cols="1.6fr 1fr 0.8fr 0.8fr" />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="No categories yet — create your first one"
              hint="Categories group assets and can carry a default warranty period."
              actionLabel="Add Category"
              onAction={openCreate}
            />
          ) : (
            <div className="divide-y divide-border">
              {categories.map((cat, i) => (
                <div
                  key={cat.id}
                  className={`grid grid-cols-[1.6fr_1fr_0.8fr_0.8fr] px-5 py-4 items-center gap-4 ${
                    i % 2 === 1 ? 'bg-neutral-100/20' : ''
                  }`}
                >
                  <div className="font-medium">{cat.name}</div>
                  <div className="text-neutral-500 text-sm leading-5">
                    {cat.warrantyMonths ? `${cat.warrantyMonths} months` : '—'}
                  </div>
                  <div className="text-sm leading-5">{cat.assetCount}</div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => openEdit(cat)}
                      className="inline-flex rounded-lg text-sm leading-5 border-neutral-200 border-1 border-solid px-3 py-2 items-center gap-2"
                    >
                      <Pencil className="size-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => requestDelete(cat)}
                      className="inline-flex rounded-lg text-[#e7000b] text-sm leading-5 border-[#e7000b]/20 border-1 border-solid px-3 py-2 items-center gap-2"
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editing ? 'Edit category' : 'Add category'}>
        <div className="space-y-4">
          <Field label="Category name">
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Laptops"
            />
          </Field>
          <Field label="Warranty period (months)" hint="Optional.">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.warrantyMonths}
              onChange={(e) => setForm((f) => ({ ...f, warrantyMonths: e.target.value }))}
              placeholder="e.g. 24"
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={() => setModalOpen(false)}
            disabled={saving}
            className="inline-flex font-medium rounded-xl bg-white text-neutral-950 text-sm leading-5 border-neutral-200 border-1 border-solid px-4 py-2 items-center gap-2 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={saving || !form.name.trim()}
            className="inline-flex font-medium rounded-xl bg-neutral-900 text-neutral-50 text-sm leading-5 px-4 py-2 items-center gap-2 disabled:opacity-60"
          >
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create category'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => !deletePending && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        pending={deletePending}
        danger
        title={`Delete "${deleteTarget?.name}"?`}
        description="If assets still reference this category, the deletion will be blocked and you'll see why."
        confirmLabel="Delete category"
      />
    </>
  );
}