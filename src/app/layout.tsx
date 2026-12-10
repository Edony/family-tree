import type { Metadata, Viewport } from "next";
import { Cedarville_Cursive, Cormorant_Garamond, Instrument_Sans, Nothing_You_Could_Do } from "next/font/google";
import { OfflineBar } from "@/components/site/offline-bar";
import { ToastProvider } from "@/components/ui";
import { platform } from "@/config/platform";
import { SIDEBAR_SCRIPT } from "@/features/app-shell/sidebar-fold";
import { TEXT_SIZE_SCRIPT } from "@/features/settings/text-size-script";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const instrument = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-instrument" });
const cedarville = Cedarville_Cursive({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cedarville",
  preload: false,
});
const nothing = Nothing_You_Could_Do({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-nothing",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: platform.name, template: `%s · ${platform.name}` },
  description: platform.description,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1f3a2e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${instrument.variable} ${cedarville.variable} ${nothing.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* A side bar the member made narrow stays narrow, and bigger words stay bigger, from the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_SCRIPT + TEXT_SIZE_SCRIPT }} />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
        <OfflineBar />
      </body>
    </html>
  );
}
