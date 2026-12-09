import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Folio",
  description:
    "A research paper summarizer where every claim is footnoted to the paper itself.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
