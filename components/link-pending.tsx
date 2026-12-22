"use client";

import { useLinkStatus } from "next/link";

/** Marks a link that is still loading. globals.css dims the product grid while one exists. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span data-pending hidden /> : null;
}
