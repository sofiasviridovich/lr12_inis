import type { AppProps } from "next/app";
import { CartProvider } from "@/context/CartContext";
import { sofiaSans } from "@/lib/font";
import "bootstrap/dist/css/bootstrap.min.css";
import "@/styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div id="app-root" className={sofiaSans.className}>
      <CartProvider>
        <Component {...pageProps} />
      </CartProvider>
    </div>
  );
}
