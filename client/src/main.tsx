import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";

import "./styles.css"; // <-- ADDED THIS TO FIX STYLING

// Setup React Query
const queryClient = new QueryClient();

// Setup TanStack Router
const router = createRouter({ 
  routeTree, 
  context: { queryClient } 
});

const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
}