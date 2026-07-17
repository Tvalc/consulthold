import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ConsultHold — the consult fee books the slot",
  description:
    "A paid-consult booking link for small law firms: collect the consultation fee up front, qualify the matter with AI, and flag the conflict check — so you walk into every consult already prepped.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">
        <header className="site-header">
          <Link href="/" className="brand">
            Consult<span>Hold</span>
          </Link>
          <nav className="nav-links">
            <Link href="/#demo">Demo firms</Link>
            <Link href="/seattle">Seattle plan</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          ConsultHold · Seattle MVP · a{" "}
          <a href="https://glittercloud.solutions">Glittercloud Solutions</a> build
        </footer>
      </body>
    </html>
  );
}
