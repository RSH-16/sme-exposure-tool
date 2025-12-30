import "./globals.css";
import Providers from "./providers";
import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ExposureLite",
  description: "SME Digital Exposure Dashboard",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
        <Toaster richColors closeButton />
      </body>
    </html>
  );
}
