import type { Metadata, Viewport } from "next";
import {
  Instrument_Sans,
  Plus_Jakarta_Sans,
  Red_Hat_Mono,
} from "next/font/google";
import { ServiceWorkerRegister } from "@/components/pwa/sw-register";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-red-hat-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "NUMI — Aprenda. Organize. Evolua.",
    template: "%s | NUMI",
  },
  description:
    "Plataforma de evolução financeira pessoal para jovens de 12 a 21 anos. Organize seu dinheiro, crie metas, evolua hábitos e aprenda educação financeira.",
  applicationName: "NUMI",
  icons: {
    icon: "/icons/numi-icon.svg",
    apple: "/icons/numi-icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NUMI",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6F0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${instrumentSans.variable} ${plusJakartaSans.variable} ${redHatMono.variable}`}
    >
      <body className="min-h-dvh bg-background text-on-background antialiased">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
