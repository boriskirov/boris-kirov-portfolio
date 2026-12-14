import { Html, Head, Main, NextScript } from "next/document";

// The background is also set inline (not just in base.css) so the very first
// paint of a fresh document is already dark. A full page load, such as the
// timeline subdomain's home button going to the main site, would otherwise
// flash the browser's white default until the stylesheet has loaded.
export default function Document() {
  return (
    <Html>
      <Head>
        <style>{`html{background-color:rgb(6,6,6)}`}</style>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
