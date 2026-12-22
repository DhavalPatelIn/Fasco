import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { Compare } from "@/components/saved-lists";

export const metadata: Metadata = { title: "Compare", robots: { index: false } };

export default function ComparePage() {
  return (
    <>
      <PageHeading title="Compare" />
      <Compare />
    </>
  );
}
