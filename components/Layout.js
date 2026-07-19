import Head from 'next/head';
import Header from './Header';

export default function Layout({ title = 'SpeakTogether AI', children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>{title}</title>
      </Head>
      <Header />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
