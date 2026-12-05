import "./agent";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { App } from "./app/App";
import "@ui-sdk/core/layer.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./i18n";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

async function start() {
  if (import.meta.env.DEV) {
    const { startMockApi } = await import("./mocks/browser");
    await startMockApi();
  }

  const container = document.getElementById("root");
  if (!container) throw new Error("Root element missing");

  createRoot(container).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  );
}

void start();
