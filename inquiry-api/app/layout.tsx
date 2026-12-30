import type { ReactNode } from "react";

export const metadata = {
  title: "Vapor Trails Aviation inquiries",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#050505",
          color: "#c9ccd1",
          fontFamily: '"Inter Tight", system-ui, sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
