import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="CrowdStrike Incident Classifier using ENISA Taxonomy" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <body className="bg-cs-dark text-cs-text-primary">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}