import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "BTP Lab · FPGA Research Workspace",
  description:
    "Research notes, design decisions, and verification milestones for fault-resilient FPGA accelerators.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
