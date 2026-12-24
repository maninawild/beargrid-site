"use client";

import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useEffect, useState } from "react";

export const ContactQuery = createContext("");

// Keep the query-dependent part out of the static navigation and form markup.
function QueryReader({ onChange }: { onChange: (query: string) => void }) {
  const params = useSearchParams();
  useEffect(() => onChange(params.toString()), [params, onChange]);
  return null;
}

export function ContactQueryProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  return (
    <ContactQuery.Provider value={query}>
      <Suspense fallback={null}><QueryReader onChange={setQuery} /></Suspense>
      {children}
    </ContactQuery.Provider>
  );
}
