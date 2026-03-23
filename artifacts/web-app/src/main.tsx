import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl, setCustomHeaderGetter } from "@workspace/api-client-react";

if (import.meta.env.VITE_API_URL) {
  setBaseUrl(import.meta.env.VITE_API_URL);
}

setCustomHeaderGetter((): Record<string, string> => {
  const provider = localStorage.getItem("llm_provider");
  const apiKey = localStorage.getItem("llm_key");
  const model = localStorage.getItem("llm_model");
  if (provider && apiKey && model) {
    return {
      "x-llm-provider": provider,
      "x-llm-key": apiKey,
      "x-llm-model": model,
    };
  }
  return {};
});

createRoot(document.getElementById("root")!).render(<App />);
