import AuthForm from "@/components/auth-form";

export const metadata = { title: "ورود" };

export default function Page() {
  return <AuthForm mode="login" isMock={!process.env.BACKEND_URL} />;
}
