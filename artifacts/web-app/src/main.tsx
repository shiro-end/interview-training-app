import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl, setCustomHeaderGetter } from "@workspace/api-client-react";
import { getActiveLLMSettings } from "@/lib/llm-settings";

if (import.meta.env.VITE_API_URL) {
  setBaseUrl(import.meta.env.VITE_API_URL);
}

setCustomHeaderGetter((): Record<string, string> => {
  const settings = getActiveLLMSettings();
  if (settings) {
    return {
      "x-llm-provider": settings.provider,
      "x-llm-key": settings.key,
      "x-llm-model": settings.model,
    };
  }
  return {};
});

createRoot(document.getElementById("root")!).render(<App />);
