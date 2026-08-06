import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type Role = "Admin" | "Asset Manager" | "Department Head" | "Employee";

export const ROLES: Role[] = ["Admin", "Asset Manager", "Department Head", "Employee"];

export type RoleUser = { name: string; initials: string; dept: string };

const users: Record<Role, RoleUser> = {
  Admin: { name: "Jane Doe", initials: "JD", dept: "Global" },
  "Asset Manager": { name: "Sara Chen", initials: "SC", dept: "IT Support" },
  "Department Head": { name: "Ravi Kumar", initials: "RK", dept: "Engineering" },
  Employee: { name: "Priya Sharma", initials: "PS", dept: "Engineering" },
};

type Permissions = {
  canSeeOrgSetup: boolean;
  canRegisterAsset: boolean;
  canApprove: boolean;
  canSeeAudits: boolean;
  canSeeReports: boolean;
  scope: "all" | "department" | "self";
};

function permissionsFor(role: Role): Permissions {
  switch (role) {
    case "Admin":
      return {
        canSeeOrgSetup: true,
        canRegisterAsset: true,
        canApprove: true,
        canSeeAudits: true,
        canSeeReports: true,
        scope: "all",
      };
    case "Asset Manager":
      return {
        canSeeOrgSetup: false,
        canRegisterAsset: true,
        canApprove: true,
        canSeeAudits: true,
        canSeeReports: true,
        scope: "all",
      };
    case "Department Head":
      return {
        canSeeOrgSetup: false,
        canRegisterAsset: false,
        canApprove: true,
        canSeeAudits: false,
        canSeeReports: true,
        scope: "department",
      };
    case "Employee":
    default:
      return {
        canSeeOrgSetup: false,
        canRegisterAsset: false,
        canApprove: false,
        canSeeAudits: false,
        canSeeReports: false,
        scope: "self",
      };
  }
}

type RoleContextValue = {
  role: Role;
  setRole: (role: Role) => void;
  user: RoleUser;
  can: Permissions;
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Admin");
  const value = useMemo(
    () => ({ role, setRole, user: users[role], can: permissionsFor(role) }),
    [role],
  );
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within a RoleProvider");
  return ctx;
}
