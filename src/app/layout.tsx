import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Limloop — Một vòng đời mới, một dấu ấn riêng",
    template: "%s | Limloop",
  },
  description:
    "Khám phá túi và phụ kiện từ vật liệu tái chế. Chọn chiếc túi cho nhịp sống của bạn.",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
