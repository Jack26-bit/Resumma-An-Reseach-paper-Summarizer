import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StyleguideClient } from "./StyleguideClient";

export const metadata: Metadata = {
  title: "Style Guide",
};

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <StyleguideClient />;
}
