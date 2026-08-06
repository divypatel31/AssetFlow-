# AssetFlow UI

Build the complete frontend UI for "AssetFlow", an Enterprise Asset & Resource Management ERP.

Design System & Tech Stack: Use React, Tailwind CSS, and shadcn/ui. Create a multi-page application structure (or simulate routing with state). The UI must be professional, data-dense, and highly responsive. Use a neutral color palette (slate/gray) with semantic colors for asset lifecycles (Available=Green, Allocated/Reserved=Yellow, Under Maintenance=Red, Disposed/Retired=Gray). Use Lucide React for icons.

App Layout (The Shell):

Left Sidebar (Collapsible): Include navigation links for Dashboard, Org Setup, Asset Directory, Asset Allocation, Resource Booking, Maintenance, Asset Audits, Reports, and Activity Logs. At the bottom, display the user profile (Name: "Jane Doe", Role: "Admin").

Top Header: Include Breadcrumbs, a Global Search bar (to search assets by ID), and a Notifications bell highlighting overdue returns and booking alerts.

Main Content Area: A large container with a light gray background (bg-slate-50) where the page content will render.

Please generate the following core screens within this layout:

1. Login & Signup Screen

Create a split-screen auth layout. Left side: Branding/Value prop. Right side: Auth card.

Tabs to switch between "Login" and "Create Account".

Login Form: Email, Password, "Forgot Password" link.

Signup Form (Crucial Rule): Fields for Name, Email, Password, and a "Department" dropdown. Do NOT include a "Role" selection dropdown. All new signups must default to "Employee".

2. Admin Dashboard

Welcome header: "Welcome back, Jane. Here's your asset overview."

6 KPI Cards: Assets Available, Assets Allocated, Maintenance Today, Active Bookings, Pending Transfers, and Upcoming Returns. Highlight "Overdue Returns" in a separate, alert-styled red card.

Two-column grid below: "Recent Activity" (timeline of events) and "Quick Actions" (buttons: Register Asset, Book Resource, Report Issue).

3. Organization Setup (Admin Only)

Use a Tabs component with three panels:

Departments: Table with Name, Dept Head, Parent Dept, Status.

Asset Categories: Table listing categories (Electronics, Furniture, Vehicles) and custom fields.

Employee Directory: Table displaying Name, Email, Dept, Role, and Status. Include an "Edit Role" action allowing Admins to promote an Employee to "Department Head" or "Asset Manager".

4. Asset Registration & Directory

Main View: A comprehensive Data Table. Columns: Asset Tag, Name, Category, Lifecycle Status (use colored badges), Assigned To, and Actions.

Filter Bar: Search input, Category dropdown, Status dropdown.

Registration Form: A modal/side-sheet with fields: Name, Category, auto-generated Asset Tag (read-only, e.g., AF-0001), Serial Number, Condition, Location, and a toggle for "Shared/Bookable".

5. Asset Allocation & Transfer

Split-view layout. Left side: Searchable list of assets. Right side: Allocation panel.

Conflict Rule UI: Show an error state UI saying: "Error: Laptop AF-0114 is currently held by Priya." Next to this, provide an "Initiate Transfer Request" button.

Below this, show a table of "Pending Transfer Requests" tracking the workflow (Requested → Approved → Re-allocated).

6. Resource Booking

Main View: A daily calendar/timeline layout.

Y-axis: Resource names (e.g., "Conference Room A", "Delivery Van"). X-axis: Time slots (8 AM to 6 PM).

Place colored blocks on the timeline for active bookings.

Validation State: Design an error alert simulating overlap validation: "Error: Overlapping timeslot. Room B2 is already booked from 9:00-10:00."

7. Maintenance Management

Kanban board layout representing the approval workflow.

Columns: "Pending Approval", "Technician Assigned", "In Progress", "Resolved".

Cards should show: Asset ID, Issue Description, Priority Badge, Reported By.

For cards in "Pending Approval", add prominent "Approve" (Green) and "Reject" (Red) buttons directly on the card.

8. Asset Audit

Page header with a "Create Audit Cycle" button.

Main view: List of Active Audit Cycles.

Auditor View: Clicking a cycle shows a table of assets to be checked. For each, provide a toggle/radio group: "Verified", "Missing", or "Damaged".

Include a side panel showing an auto-generated "Discrepancy Report" for flagged items.

9. Reports & Analytics

Dashboard with mock charts (Recharts style).

Include: "Asset Utilization Trends" (Bar chart), "Maintenance Frequency" (Pie chart), and "Resource Booking Peak Windows" (Heatmap/Stacked bar).

10. Activity Logs & Notifications

Vertical timeline feed detailing system events (e.g., "Admin promoted Priya", "Laptop AF-0114 allocated").

Distinct visual styles for standard logs vs. alerts (e.g., red text for "Overdue Return Alert").

Filter tabs: All Events, Alerts/Overdue, Approvals, Admin Logs.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c2800b60-7ac2-415d-b99f-9ece943f99eb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
