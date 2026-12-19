import type { Metadata } from "next";
import WorkClientView from "@/components/work-showcase/WorkClientView";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata("/work");

export default function WorkPage() {
  return <WorkClientView />;
}
