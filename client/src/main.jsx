import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import CatalogProvider from "./context/CatalogProvider.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <App />
        </CatalogProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            className: "text-sm",
            style: { background: "#1b1c20", border: "1px solid #2c2e34", color: "#ffffff", borderRadius: "12px", padding: "10px 14px" },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
