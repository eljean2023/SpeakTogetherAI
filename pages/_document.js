import { Html, Head, Main, NextScript } from 'next/document';
import { SETTINGS_STORAGE_KEY } from '../lib/storage/settingsStorage';

const themeInitScript = `
(function () {
  try {
    var raw = window.localStorage.getItem('${SETTINGS_STORAGE_KEY}');
    var settings = raw ? JSON.parse(raw) : null;
    if (settings && settings.darkMode) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="SpeakTogether AI - speak your language, understand everyone." />
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
