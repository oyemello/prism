import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  document.body.innerHTML = '<div style="color:red;padding:16px">ERROR: #root not found</div>';
} else {
  try {
    createRoot(rootEl).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  } catch (e) {
    rootEl.innerHTML = '<div style="color:red;padding:16px;font-size:11px">ERROR: ' + String(e) + '</div>';
  }
}
