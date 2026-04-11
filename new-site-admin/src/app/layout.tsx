import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { AdminApiProvider } from "@/lib/admin-api-provider";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "SportMAX — админка",
  description: "Панель управления SportMAX",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${montserrat.variable} font-sans antialiased`}>
        <AdminApiProvider>{children}</AdminApiProvider>
      </body>
    </html>
  );
}
