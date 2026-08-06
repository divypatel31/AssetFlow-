# AssetFlow UI

AssetFlow is the frontend interface for an Enterprise Asset & Resource Management ERP. Designed with a professional, data-dense, and highly responsive UI, it replaces spreadsheets and paper logs with real-time visibility for tracking physical assets, allocating resources without conflict, and running structured maintenance and audit workflows.

## Tech Stack
* **React**
* **Tailwind CSS**
* **shadcn/ui**
* **Lucide React** (Icons)
* **Recharts** (Data Visualization)

## Core Features & Modules

* **Role-Based Access Control:** Secure onboarding and distinct permissions for Admin, Asset Manager, Department Head, and Employee roles.
* **Admin Dashboard:** Real-time KPI tracking for available assets, active allocations, maintenance, and overdue returns.
* **Organization Setup:** Centralized management of departments, asset categories, and employee directories.
* **Asset Registration & Directory:** Comprehensive data tables with lifecycle status tracking and detailed filtering.
* **Allocation & Conflict Prevention:** Strict system rules to prevent double-allocation with an integrated transfer request workflow.
* **Resource Booking:** Visual daily calendar to book shared spaces and vehicles with built-in overlap validation.
* **Maintenance Management:** Kanban board for routing repair requests through an approval workflow before work begins.
* **Asset Auditing:** Structured verification cycles with auto-generated discrepancy reports for missing or damaged items.
* **Reports & Analytics:** Visual charts for utilization trends, maintenance frequency, and peak booking windows.
* **Activity Logs:** System-wide audit trails and real-time notification feeds.

## Getting Started

To run this project locally, ensure you have [Bun](https://bun.sh/) (or npm/yarn) installed on your machine.

1. **Clone the repository:**
   ```bash
   git clone <this-repository-url>
   cd <repository-name>


1 . Install dependencies:

    Bash
    bun install
    # or npm install

2 . Start the development server:

    Bash
    bun run dev
    # or npm run dev

3 . View the App: Open the localhost URL provided in your terminal (usually http://localhost:5173 or 8080) to view it in the browser.