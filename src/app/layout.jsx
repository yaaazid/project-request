import "@fontsource-variable/inter";
import "./globals.css";

export const metadata = {
  title: "Mulai Proyek",
  description: "Isi brief singkat untuk proyek website atau aplikasi kamu.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}