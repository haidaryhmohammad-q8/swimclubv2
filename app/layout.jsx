import "../design-system/tokens.css";
import "../design-system/components/bundle.css";
import "./app.css";

export const metadata = {
  title: "Little Dolphins — Swimming lessons for kids",
  description: "Book swimming lessons for children aged 3 to 12 in under two minutes — no account needed.",
  icons: { icon: "/assets/Logos/logo.svg" }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#15245f"
};

/* Arabic first: the site opens right-to-left; the language toggle flips lang/dir on <html>. */
export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
