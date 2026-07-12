// client/src/pages/OrganizationSetup/index.tsx
import { useEffect, useState } from 'react';
import { Building2, Tag, Users } from 'lucide-react';
import * as api from '../../api/organization';
import type { Department, Employee } from '../../api/organization';
import { RequireAdmin } from '../../components/org/RequireAdmin';
import { ToastProvider } from '../../components/org/Toast';
import { DepartmentsTab } from '../../modules/org-setup/DepartmentsTab';
import { CategoriesTab } from '../../modules/org-setup/CategoriesTab';
import { EmployeesTab } from '../../modules/org-setup/EmployeesTab';

type TabKey = 'departments' | 'categories' | 'employees';

function OrganizationSetupContent() {
  const [tab, setTab] = useState<TabKey>('departments');

  // Lightweight lookups shared across tabs: DepartmentsTab's "head" dropdown
  // needs the employee list, EmployeesTab's filter pills need department
  // names. Each tab still owns its own richer, filtered fetch beyond this.
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    api.getEmployeeDirectory().then(setEmployees).catch(() => {});
    api.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  return (
    <div className="bg-white text-neutral-950 w-full min-h-screen">
      <div className="max-w-[1140px] mx-auto p-8 flex flex-col gap-6 w-full">
        <div className="flex justify-between items-center gap-6 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="size-11 shadow-sm rounded-2xl bg-neutral-900 text-neutral-50 flex justify-center items-center">
              <Building2 className="size-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="font-semibold text-2xl leading-8 tracking-tight">AssetFlow</h1>
                <span className="font-medium rounded-full bg-neutral-100 text-neutral-900 text-xs leading-4 px-2.5 py-1">
                  Admin only
                </span>
              </div>
              <p className="text-neutral-500 text-sm leading-5">
                Organization setup is the foundation for departments, asset categories, and employee governance.
              </p>
            </div>
          </div>
          <div className="shadow-sm rounded-full bg-neutral-100 border-neutral-200 border-1 border-solid p-1">
            <div className="flex items-center gap-1">
              <TabButton icon={Building2} label="Department Management" active={tab === 'departments'} onClick={() => setTab('departments')} />
              <TabButton icon={Tag} label="Asset Categories" active={tab === 'categories'} onClick={() => setTab('categories')} />
              <TabButton icon={Users} label="Employee Directory" active={tab === 'employees'} onClick={() => setTab('employees')} />
            </div>
          </div>
        </div>

        {tab === 'departments' && <DepartmentsTab employees={employees} />}
        {tab === 'categories' && <CategoriesTab />}
        {tab === 'employees' && <EmployeesTab departments={departments} />}
      </div>
    </div>
  );
}

function TabButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Building2;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex font-medium rounded-full text-sm leading-5 px-4 py-2 items-center gap-2 transition-colors ${
        active ? 'shadow-sm bg-neutral-900 text-neutral-50' : 'text-neutral-500'
      }`}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}

export default function OrganizationSetup() {
  return (
    <RequireAdmin>
      <ToastProvider>
        <OrganizationSetupContent />
      </ToastProvider>
    </RequireAdmin>
  );
}