import "@fontsource-variable/vazirmatn";
import "./globals.css";
import Providers from "@/components/providers";

export const metadata = {
  title: { default: "Taskora", template: "%s | Taskora" },
  description: "مدیریت پروژه، تسک و تیم",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
