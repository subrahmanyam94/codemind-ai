import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Mulish, Source_Code_Pro } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const mulish = Mulish({ variable: "--font-mulish", subsets: ["latin"], weight: ["600", "700", "800"] });
const sourceCode = Source_Code_Pro({ variable: "--font-source-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "CodeMind AI", template: "%s — CodeMind AI" },
  description:
    "Multi-language AI code review with Hindsight persistent memory of your team's conventions.",
};

export const viewport: Viewport = {
  themeColor: "#120d0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${mulish.variable} ${sourceCode.variable} bg-surface antialiased`}
    >
      <body className="bg-surface font-sans text-on-surface">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
