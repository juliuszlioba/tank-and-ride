import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Tank &amp; Ride</h1>
      <LoginForm />
    </main>
  );
}
