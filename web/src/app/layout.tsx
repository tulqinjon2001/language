import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import { THEME_SCRIPT } from "@/lib/theme-script";

// Manrope: kirill harflarida urg'u belgisi (◌́) unli ustiga to'g'ri tushadi (Inter'da siljib qoladi)
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Russkiy: rus tilini o'rganing",
  description: "O'zbek tilida so'zlashuvchilar uchun rus tilini o'rganish platformasi: kartochkalar va AI bilan matn mashqlari",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7f8" },
    { media: "(prefers-color-scheme: dark)", color: "#081014" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme brauzerda skript orqali qo'yiladi, shuning uchun gidratsiya ogohlantirishini o'chiramiz
    <html lang="uz" className={`${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <Nav />
        <div className="lg:pl-64">
          <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16">{children}</main>
        </div>
      </body>
    </html>
  );
}
