import type { Metadata, Viewport } from "next";
import { Open_Sans, Sora } from "next/font/google";
import "./globals.css";
import Providers from "@/components/layout/providers";


const sora = Sora({
  subsets: ["latin"],
  variable: "--font-logo",
  weight: ["400", "500", "600", "700"],
});
const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Inkvoice",
    template: "%s | Inkvoice",
  },
  description: "Gestión de facturas profesional para freelancers y autónomos",
  robots: {
    index: false,
    follow: false,
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body
        className={`${openSans.variable} ${sora.variable} font-sans`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
