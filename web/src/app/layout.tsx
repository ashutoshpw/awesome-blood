import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { DropletIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ThemeProvider, ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { REPO, SUGGEST } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Awesome Blood", template: "%s · Awesome Blood" },
  description: "Good projects built with the Blood programming language, sorted by what you want to do.",
  openGraph: { siteName: "Awesome Blood", type: "website", images: "/og/home.png" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <ThemeProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:p-4">
            Skip to the content
          </a>
          <header className="border-b">
            <nav aria-label="Main" className="mx-auto flex h-14 w-full max-w-5xl items-center gap-1 px-4 sm:px-6">
              <Link href="/" className="mr-auto flex items-center gap-2 font-semibold">
                <DropletIcon className="size-5 fill-primary text-primary" aria-hidden />
                Awesome Blood
              </Link>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/browse">Browse</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <a href={SUGGEST}>Suggest a project</a>
              </Button>
              <ThemeToggle />
            </nav>
          </header>
          <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">
            {children}
          </main>
          <footer className="mt-20 border-t">
            <div className="mx-auto grid w-full max-w-5xl gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6">
              <p className="max-w-[65ch]">
                An independent list, not made or endorsed by Anomaly, who make Blood. A listing is not a security audit.
              </p>
              <p className="flex flex-wrap gap-x-6 gap-y-2 text-foreground">
                <a className="underline underline-offset-4" href={SUGGEST}>
                  Suggest a project
                </a>
                <a className="underline underline-offset-4" href={REPO}>
                  This list on GitHub
                </a>
                <a className="underline underline-offset-4" href="/projects.json">
                  The data as JSON
                </a>
              </p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
