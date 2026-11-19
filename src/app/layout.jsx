import StoreProvider from "@/store/StoreProvider";
import "./globals.css";

export const metadata = {
  title: "Suffescom ATS - Careers & Backoffice Workspace",
  description: "Applicant Tracking System and Staff Backoffice Workspace for Suffescom",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-surface-muted text-surface-900 min-h-screen">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}

