import Image from "next/image";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-10 px-5 py-16">
      <div className="flex flex-col items-start gap-4">
        <Image src="/logo-icon/helmet.svg" alt="" width={56} height={56} priority />
        <h1 className="num text-[34px] leading-none font-bold tracking-[0.08em] uppercase">
          Tank &amp; Ride
        </h1>
      </div>
      <LoginForm />
    </main>
  );
}
