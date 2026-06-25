import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { PromptCartDrawer } from "@/components/gsap/prompt-cart-drawer";
import { SessionProviderWrapper } from "@/components/providers/session-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GSAP Effect Library — Live Demos & Copyable Code",
  description: "A curated, production-ready library of GSAP animation effects with live online demonstrations and copy-paste code. Text, scroll, hover, SVG, 3D, timelines and motion path.",
  keywords: ["GSAP", "animation", "GreenSock", "React", "scroll trigger", "motion path", "frontend"],
  authors: [{ name: "GSAP Effect Library" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "GSAP Effect Library",
    description: "Live demos & copyable GSAP code",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="help" type="text/plain" href="/llms.txt" title="AI Documentation" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SessionProviderWrapper>
            {children}
            <Toaster />
            <PromptCartDrawer />
          </SessionProviderWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
