import "./globals.css";
import FileGuard from "@/components/FileGuard";
import AlertScroller from "@/components/AlertScroller";

export const metadata = { title: "Rental ERP" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <FileGuard />
        <AlertScroller />
      </body>
    </html>
  );
}
