import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
});
// display face for titles: Alexandria, a clear modern Arabic that holds up at large sizes
const display = Alexandria({ subsets: ["arabic"], weight: ["500", "600", "700", "800"], variable: "--font-display-ar" });
const latin = Inter({ subsets: ["latin"], variable: "--font-latin" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: "مسلك — مهارات مثبتة بالأدلة ومشاريع حقيقية",
  description: "منصة تحوّل تعلّم الطالب إلى مهارات مثبتة بالأدلة، وتطابقه مع مشاريع شركات مدفوعة.",
};

// Applies the saved theme before paint to avoid a flash.
const themeScript = `try{var t=localStorage.getItem('maslak-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning
      className={`${arabic.variable} ${display.variable} ${latin.variable} ${code.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
