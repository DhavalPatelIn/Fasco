"use client";

import { usePathname } from "next/navigation";

/** The current path. Vercel calls the home page "/index" when it renders it again, the browser calls it "/". */
export function usePath() {
  const pathname = usePathname();
  return pathname === "/index" ? "/" : pathname;
}
