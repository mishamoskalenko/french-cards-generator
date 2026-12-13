import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import "../globals.css";
import { Providers } from "../../store/Providers";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Script from "next/script";

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "French Cards",
  description:
    "Create tactile French vocabulary flashcards on any topic with native pronunciation and saved progress.",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${literata.variable} ${manrope.variable}`}
    >
      <body>
        <Providers>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </Providers>
        <Script src="https://accounts.google.com/gsi/client" async />
        <Analytics />
      </body>
    </html>
  );
}
