import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/trpc/Provider";

export const metadata: Metadata = {
  title: "Renzoa — Resume that writes itself",
  description:
    "Renzoa builds your resume from LinkedIn, then tailors it to any job description in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="antialiased">
        <Providers googleClientId={googleClientId}>{children}</Providers>
      </body>
    </html>
  );
}
