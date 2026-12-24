import { LoginForm } from "@/components/auth-form";

export default function AdminLoginPage() {
  return (
    <div className="min-h-dvh bg-ink px-4 py-10 text-cream">
      <LoginForm admin googleEnabled={false} />
    </div>
  );
}
