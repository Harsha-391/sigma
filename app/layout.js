import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import Chrome from "@/components/Chrome";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "SIGMA — Modern Fashion, Quietly Made",
    template: "%s · SIGMA",
  },
  description:
    "Sigma Digi Commerce Pvt Ltd — considered clothing and accessories for a modern wardrobe. Small runs, lasting fabric, honest pricing.",
  keywords: ["fashion", "clothing", "sigma", "womenswear", "menswear", "accessories"],
};

export const viewport = {
  themeColor: "#faf8f5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="antialiased">
        <StoreProvider>
          <Chrome>{children}</Chrome>
        </StoreProvider>
      </body>
    </html>
  );
}
