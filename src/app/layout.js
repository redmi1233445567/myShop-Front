import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "المتقين | نظام إدارة المخزن",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <body
        className={`${cairo.className} bg-[#050505] text-white antialiased overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
