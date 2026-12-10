import type { Metadata } from "next";
import { NewSummaryClient } from "@/components/paper/NewSummaryClient";

export const metadata: Metadata = {
  title: "New summary",
};

export default function NewSummaryPage() {
  return <NewSummaryClient />;
}
