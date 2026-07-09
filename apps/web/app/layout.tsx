import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DecisionLab — Policy Simulation & Decision Intelligence",
  description:
    "Design, simulate and audit decision policies before production with expected cost, sensitivity and audit trails.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
