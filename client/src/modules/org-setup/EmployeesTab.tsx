// client/src/pages/OrganizationSetup/EmployeesTab.tsx
import { useEffect, useState } from 'react';
import { ChevronDown, Loader2, RotateCcw, Search, ShieldAlert, ToggleLeft, Users } from 'lucide-react';
import * as api from '../../api/organization';
import type { Department, Employee, Role } from '../../api/organization';
import { StatusBadge, TableSkeleton, EmptyState } from '../../components/org/TableParts';
import { useToast } from '../../components/org/Toast';

const ROLE_LABEL: Record<Role, string> = {
  EMPLOYEE: 'Employee',
  DEPARTMENT_HEAD: 'Department Head',
  ASSET_MANAGER: 'Asset Manager',
  ADMIN: 'Admin',
};

// Only these are offered in the row dropdown — ADMIN is never assignable
// from here, matching the backend's rejection of it on this endpoint.
const ASSIGNABLE_ROLES: Role[] = ['EMPLOYEE', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'];

const ROLE_BADGE: Record<Role, string> = {
  EMPLOYEE: 'bg-neutral-100 text-neutral-900',
  DEPARTMENT_HEAD: 'bg-amber-50 text-amber-700',
  ASSET_MANAGER: 'bg-sky-50 text-sky-700',
  ADMIN: 'bg-violet-50 text-violet-700',
};

export function EmployeesTab({ departments }: { departments: Department[] }) {
  const { pushToast } = useToast();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [rowBusy, setRowBusy] = useState<Record<string, 'role' | 'status'>>({});

  // Debounce search + filters into one directory request, rather than
  // filtering client-side — the backend already supports all four params.
  useEffect(() => {
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const data = await api.getEmployeeDirectory({
          search: query || undefined,
          departmentId: deptFilter !== 'all' ? deptFilter : undefined,
          role: roleFilter !== 'all' ? (roleFilter as Role) : undefined,
          status: statusFilter !== 'all' ? (statusFilter as 'Active' | 'Inactive') : undefined,
        });
        setEmployees(data);
      } catch {
        pushToast('Could not load the employee directory.', 'error');
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, deptFilter, roleFilter, statusFilter]);

  const setBusy = (id: string, kind: 'role' | 'status') => setRowBusy((s) => ({ ...s, [id]: kind }));
  const clearBusy = (id: string) =>
    setRowBusy((s) => {
      const copy = { ...s };
      delete copy[id];
      return copy;
    });

  const changeRole = async (emp: Employee, newRole: Role) => {
    if (newRole === emp.role) return;
    setBusy(emp.id, 'role');
    try {
      await api.updateEmployeeRole({ employeeId: emp.id, newRole });
      setEmployees((es) => es.map((e) => (e.id === emp.id ? { ...e, role: newRole } : e)));
      pushToast(`${emp.name} is now ${ROLE_LABEL[newRole]}.`);
    } catch (err: any) {
      pushToast(err?.data?.error ?? `Could not update ${emp.name}'s role.`, 'error');
    } finally {
      clearBusy(emp.id);
    }
  };

  const toggleStatus = async (emp: Employee) => {
    setBusy(emp.id, 'status');
    const nextActive = !emp.isActive;
    try {
      await api.setEmployeeStatus(emp.id, nextActive);
      setEmployees((es) => es.map((e) => (e.id === emp.id ? { ...e, isActive: nextActive } : e)));
      pushToast(`${emp.name} was ${nextActive ? 'reactivated' : 'deactivated'}.`);
    } catch {
      pushToast(`Could not update ${emp.name}'s status.`, 'error');
    } finally {
      clearBusy(emp.id);
    }
  };

  const hasAnyEmployees = employees.length > 0 || query || deptFilter !== 'all' || roleFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="shadow-sm rounded-2xl bg-white border-neutral-200 border-1 border-solid p-6">
      <div className="flex justify-between items-start gap-6 flex-wrap">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-lg leading-7">Employee Directory</h2>
            <span className="font-medium rounded-full bg-amber-50 text-amber-700 text-xs leading-4 px-2.5 py-1">
              Role changes only here
            </span>
          </div>
          <p className="max-w-3xl text-neutral-500 text-sm leading-5">
            Search and filter existing employees. Change an employee's role right in the table to promote them to
            Department Head or Asset Manager, or demote back to Employee — this is the only place role changes
            happen. New employees come from self-signup, not from this screen.
          </p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-neutral-500 absolute left-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="outline-none ring-0 rounded-xl bg-white text-sm leading-5 border-neutral-200 border-1 border-solid pl-9 pr-3 w-72 h-10"
            placeholder="Search employees"
          />
        </div>
      </div>

      <div className="flex mt-4 flex-wrap gap-2">
        <PillSelect
          value={deptFilter}
          onChange={setDeptFilter}
          allLabel="All Departments"
          options={departments.map((d) => ({ value: d.id, label: d.name }))}
        />
        <PillSelect
          value={roleFilter}
          onChange={setRoleFilter}
          allLabel="All Roles"
          options={Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label }))}
        />
        <PillSelect
          value={statusFilter}
          onChange={setStatusFilter}
          allLabel="All Statuses"
          options={[
            { value: 'Active', label: 'Active' },
            { value: 'Inactive', label: 'Inactive' },
          ]}
        />
      </div>

      <div className="rounded-2xl border-neutral-200 border-1 border-solid mt-6 overflow-hidden">
        <div className="grid grid-cols-[1.4fr_1.4fr_1fr_1.1fr_0.7fr_0.9fr] font-medium uppercase bg-neutral-100/40 text-neutral-500 text-xs leading-4 tracking-wide border-neutral-200 border-t-0 border-r-0 border-b-1 border-l-0 border-solid px-5 py-3 gap-4">
          <div>Name</div>
          <div>Email</div>
          <div>Department</div>
          <div>Role</div>
          <div>Status</div>
          <div className="text-right">Actions</div>
        </div>

        {loading ? (
          <TableSkeleton cols="1.4fr 1.4fr 1fr 1.1fr 0.7fr 0.9fr" />
        ) : employees.length === 0 ? (
          hasAnyEmployees ? (
            <EmptyState icon={Search} title="No employees match these filters" hint="Try a different search term or clear a filter." />
          ) : (
            <EmptyState
              icon={Users}
              title="No employees yet"
              hint="Employees appear here automatically once they complete self-signup."
            />
          )
        ) : (
          <div className="divide-y divide-border">
            {employees.map((emp, i) => {
              const busy = rowBusy[emp.id];
              return (
                <div
                  key={emp.id}
                  className={`grid grid-cols-[1.4fr_1.4fr_1fr_1.1fr_0.7fr_0.9fr] px-5 py-4 items-center gap-4 ${
                    i % 2 === 1 ? 'bg-neutral-100/20' : ''
                  }`}
                >
                  <div className="font-medium">{emp.name}</div>
                  <div className="text-neutral-500 text-sm leading-5 truncate">{emp.email}</div>
                  <div className="text-sm leading-5">{emp.department?.name ?? '—'}</div>
                  <div>
                    {busy === 'role' ? (
                      <span className="inline-flex items-center gap-1.5 text-neutral-500 text-xs leading-4">
                        <Loader2 className="size-3 animate-spin" />
                        Saving…
                      </span>
                    ) : (
                      <div className="relative inline-block">
                        <select
                          value={emp.role}
                          onChange={(e) => changeRole(emp, e.target.value as Role)}
                          disabled={!!busy}
                          className={`appearance-none font-medium rounded-full text-xs leading-4 pl-2.5 pr-6 py-1 border-0 outline-none cursor-pointer ${ROLE_BADGE[emp.role]}`}
                        >
                          {emp.role === 'ADMIN' && <option value="ADMIN">Admin</option>}
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABEL[r]}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="size-3 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    )}
                  </div>
                  <div>
                    <StatusBadge isActive={emp.isActive} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      disabled={!!busy}
                      onClick={() => toggleStatus(emp)}
                      className="inline-flex rounded-lg text-sm leading-5 border-neutral-200 border-1 border-solid px-3 py-2 items-center gap-2 disabled:opacity-50"
                    >
                      {busy === 'status' ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : emp.isActive ? (
                        <ToggleLeft className="size-4" />
                      ) : (
                        <RotateCcw className="size-4" />
                      )}
                      {emp.isActive ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-neutral-100/30 border-neutral-200 border-1 border-solid mt-6 p-6">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-xl bg-neutral-900 text-neutral-50 flex justify-center items-center">
            <ShieldAlert className="size-5" />
          </div>
          <div className="space-y-1">
            <div className="font-medium">Access control</div>
            <p className="text-neutral-500 text-sm leading-5">
              Non-admin users are redirected away from this route and shown a not authorized message.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PillSelect({
  value,
  onChange,
  allLabel,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: { value: string; label: string }[];
}) {
  const isAll = value === 'all';
  return (
    <div className="relative inline-block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none font-medium rounded-full text-sm leading-5 pl-4 pr-8 py-2 border-1 border-solid cursor-pointer ${
          isAll ? 'bg-neutral-100 text-neutral-900 border-transparent' : 'text-neutral-900 border-neutral-200 bg-white'
        }`}
      >
        <option value="all">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="size-3.5 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500" />
    </div>
  );
}