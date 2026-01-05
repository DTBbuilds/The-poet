import "@/styles/base.css";
import "@/styles/sidebar.css";
import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Poetry Blog",
  description: "A poetry-first, minimalist blog for deep reading",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const saved = localStorage.getItem('theme');
                if (saved && saved !== 'system') {
                  document.documentElement.setAttribute('data-theme', saved);
                }
              })();
            `,
          }}
        />
      </head>
      <body>
        <Sidebar />
        <div className="main-with-sidebar">
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
