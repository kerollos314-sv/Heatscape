import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta
          name="description"
          content="HeatScape AI: AI-Powered Urban Heat Intervention & Multi-Objective Optimization Engine (FortyGuard Intelligence)"
        />
      </Head>
      <body className="bg-[#081018] text-[#F4F8FA] antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
