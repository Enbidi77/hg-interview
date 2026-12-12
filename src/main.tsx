import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import App from "./app/App";
import "./styles/base.css";
const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});
function render() {
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}
if (
  import.meta.env.VITE_ENABLE_MOCKS === "true" ||
  (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS !== "false")
)
  import("./mocks/browser").then((m) => m.start()).then(render);
else render();
import "./styles/store.css";
import "./styles/admin.css";
