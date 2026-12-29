import AuthForm from "@/components/auth-form";

export const metadata = { title: "ثبت‌نام" };

export default function Page() {
  return <AuthForm mode="register" isMock={!process.env.BACKEND_URL} />;
}
