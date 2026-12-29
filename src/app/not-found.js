import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold">این صفحه وجود ندارد</h1>
      <Link href="/dashboard" className="font-bold text-accent underline underline-offset-4">رفتن به داشبورد</Link>
    </main>
  );
}
