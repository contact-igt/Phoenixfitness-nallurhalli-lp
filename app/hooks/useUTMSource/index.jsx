import { useEffect } from "react";
import { UTM_FIELDS } from "@/app/data/utm";

export default function useUTMSource() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (UTM_FIELDS.some(field => params.get(field)?.trim())) {
        for (const field of UTM_FIELDS) {
          const value = params.get(field)?.trim();
          if (value) localStorage.setItem(field, value);
          else localStorage.removeItem(field);
        }
        return;
      }

      if (!localStorage.getItem("utm_source")) {
        const hostname = document.referrer ? new URL(document.referrer).hostname : "direct";
        localStorage.setItem("utm_source", hostname);
      }
    } catch {
      // Attribution is optional when browser storage is unavailable.
    }
  }, []);
}
