// client/src/pages/OrganizationSetup/DepartmentsTab.tsx
import { useEffect, useState } from 'react';
import { Building2, ChevronDown, Info, Pencil, Plus, RefreshCw, RotateCcw, ToggleLeft } from 'lucide-react';
import * as api from '../../api/organization';
import type { Department, Employee } from '../../api/organization';
import { Modal, Field, inputCls, selectCls } from '../../components/org/Modal';
import { ConfirmDialog } from '../../components/org/ConfirmDialog';
import { StatusBadge, TableSkeleton, EmptyState } from '../../components/org/TableParts';
import { useToast } from '../../components/org/Toast';

interface DepartmentForm {
  name: string;
  parentId: string;
  headId: string; // UI-only: used to set the new head's departmentId via employee role endpoint if you wire that up; see note below.
}

const emptyForm: DepartmentForm = { name: '', parentId: '', headId: '' };

export function DepartmentsTab({ employees }: { employees: Employee[] }) {
  const { pushToast } = useToast();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DepartmentForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState<Department | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);

  const load = async () => {
    try {
      const data = await api.getDepartments();
      setDepartments(data);
    } catch {
      pushToast('Could not load departments.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const departmentName = (id: string | null) => departments.find((d) => d.id === id)?.name ?? '—';

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };
  const openEdit = (dept: Department) => {
    setEditing(dept);
    setForm({ name: dept.name, parentId: dept.parentId ?? '', headId: dept.departmentHead?.id ?? '' });
    setModalOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await api.updateDepartment(editing.id, { name: form.name.trim(), parentId: form.parentId || null });
        pushToast(`"${form.name.trim()}" was updated.`);
      } else {
        await api.createDepartment({ name: form.name.trim(), parentId: form.parentId || null });
        pushToast(`"${form.name.trim()}" was created.`);
      }
      // NOTE: Department Head isn't part of createDepartment/updateDepartment
      // in the current backend — it's derived from Employee.role. If the
      // head dropdown here should actually assign the role, wire it through
      // api.updateEmployeeRole(headId, { newRole: 'DEPARTMENT_HEAD', departmentId }) instead.
      setModalOpen(false);
      await load();
    } catch (err: any) {
      pushToast(err?.data?.error ?? 'Something went wrong. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const requestDeactivate = (dept: Department) => setConfirmTarget(dept);

  const reactivate = async (dept: Department) => {
    try {
      await api.setDepartmentStatus(dept.id, true);
      pushToast(`"${dept.name}" is active again.`);
      await load();
    } catch {
      pushToast('Could not reactivate this department.', 'error');
    }
  };

  const confirmDeactivate = async () => {
    if (!confirmTarget) return;
    setConfirmPending(true);
    try {
      await api.setDepartmentStatus(confirmTarget.id, false);
      pushToast(`"${confirmTarget.name}" was deactivated.`);
      setConfirmTarget(null);
      await load();
    } catch (err: any) {
      pushToast(err?.data?.error ?? 'Could not deactivate this department.', 'error');
    } finally {
      setConfirmPending(false);
    }
  };

  const parentOptions = departments.filter((d) => !editing || d.id !== editing.id);

  return (
    <>
      <div className="shadow-sm rounded-2xl bg-white border-neutral-200 border-1 border-solid p-6">
        <div className="flex justify-between items-start gap-6 flex-wrap">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-lg leading-7">Department Management</h2>
              <span className="font-medium rounded-full bg-emerald-50 text-emerald-700 text-xs leading-4 px-2.5 py-1">
                Hierarchy enabled
              </span>
            </div>
            <p className="max-w-2xl text-neutral-500 text-sm leading-5">
              Create and maintain the department tree. Shown as a flat list with each department's parent called
              out — a tree view is next.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setRefreshing(true);
                load();
              }}
              className="inline-flex shadow-sm font-medium rounded-xl bg-white text-neutral-950 text-sm leading-5 border-neutral-200 border-1 border-solid px-4 py-2 items-center gap-2"
            >
              <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={openCreate}
              className="inline-flex shadow-sm font-medium rounded-xl bg-neutral-900 text-neutral-50 text-sm leading-5 px-4 py-2 items-center gap-2"
            >
              <Plus className="size-4" />
              Add Department
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-neutral-100/30 border-neutral-200 border-1 border-solid mt-6 p-4">
          <div className="text-neutral-500 text-sm leading-5 flex items-center gap-2">
            <Info className="size-4" />
            <span>Deactivating a department may affect assigned employees and assets. Confirm carefully before proceeding.</span>
          </div>
        </div>

        <div className="rounded-2xl border-neutral-200 border-1 border-solid mt-6 overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1.2fr_1fr_0.7fr_0.9fr] font-medium uppercase bg-neutral-100/40 text-neutral-500 text-xs leading-4 tracking-wide border-neutral-200 border-t-0 border-r-0 border-b-1 border-l-0 border-solid px-5 py-3 gap-4">
            <div>Department</div>
            <div>Parent Department</div>
            <div>Department Head</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>

          {loading ? (
            <TableSkeleton cols="1.4fr 1.2fr 1fr 0.7fr 0.9fr" />
          ) : departments.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No departments yet — create your first one"
              hint="Departments organize employees and assets. Start with a top-level department like Operations or Finance."
              actionLabel="Add Department"
              onAction={openCreate}
            />
          ) : (
            <div className="divide-y divide-border">
              {departments.map((dept, i) => (
                <div
                  key={dept.id}
                  className={`grid grid-cols-[1.4fr_1.2fr_1fr_0.7fr_0.9fr] px-5 py-4 items-center gap-4 ${
                    i % 2 === 1 ? 'bg-neutral-100/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-neutral-100 text-neutral-900 flex justify-center items-center">
                      <Building2 className="size-4" />
                    </div>
                    <div>
                      <div className="font-medium">{dept.name}</div>
                      <div className="text-neutral-500 text-xs leading-4">
                        {dept.parentId ? 'Child department' : 'Top-level department'}
                      </div>
                    </div>
                  </div>
                  <div className="text-neutral-500 text-sm leading-5">
                    {dept.parentId ? departmentName(dept.parentId) : '—'}
                  </div>
                  <div className="text-sm leading-5">{dept.departmentHead?.name ?? '—'}</div>
                  <div>
                    <StatusBadge isActive={dept.isActive} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => openEdit(dept)}
                      className="inline-flex rounded-lg text-sm leading-5 border-neutral-200 border-1 border-solid px-3 py-2 items-center gap-2"
                    >
                      <Pencil className="size-4" />
                      Edit
                    </button>
                    {dept.isActive ? (
                      <button
                        onClick={() => requestDeactivate(dept)}
                        className="inline-flex rounded-lg text-[#e7000b] text-sm leading-5 border-[#e7000b]/20 border-1 border-solid px-3 py-2 items-center gap-2"
                      >
                        <ToggleLeft className="size-4" />
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => reactivate(dept)}
                        className="inline-flex rounded-lg text-sm leading-5 border-neutral-200 border-1 border-solid px-3 py-2 items-center gap-2"
                      >
                        <RotateCcw className="size-4" />
                        Reactivate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit department' : 'Add department'}
        description={editing ? "Update this department's details." : 'New departments start out Active.'}
      >
        <div className="space-y-4">
          <Field label="Name">
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Field Services"
            />
          </Field>
          <Field label="Parent department" hint="Optional. Leave blank for a top-level department.">
            <div className="relative">
              <select
                className={selectCls}
                value={form.parentId}
                onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}
              >
                <option value="">None — top level</option>
                {parentOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="size-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500" />
            </div>
          </Field>
          <Field
            label="Department head"
            hint="Optional. Assigning a head here promotes that employee's role — wire this up once the backend endpoint for it is confirmed."
          >
            <div className="relative">
              <select
                className={selectCls}
                value={form.headId}
                onChange={(e) => setForm((f) => ({ ...f, headId: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="size-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500" />
            </div>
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
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create department'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => !confirmPending && setConfirmTarget(null)}
        onConfirm={confirmDeactivate}
        pending={confirmPending}
        danger
        title={`Deactivate "${confirmTarget?.name}"?`}
        description="Employees and assets assigned to this department will stay assigned but the department will no longer accept new ones. This can be reversed later."
        confirmLabel="Deactivate department"
      />
    </>
  );
}