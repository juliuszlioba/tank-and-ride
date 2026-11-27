import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { getLatest } from "@/lib/data";
import { formatKm } from "@/lib/records";
import { HeaderNav, HeaderNavLinks } from "./header-nav";

export function SiteHeader() {
  return (
    <header className="flex h-16 items-center gap-4 px-5 md:h-20 md:px-8">
      <Link
        href="/"
        className="flex items-center gap-2.5 font-num text-[17px] font-bold tracking-[0.14em] uppercase"
      >
        <Image src="/logo-icon/helmet.svg" alt="" width={30} height={30} priority />
        Tank &amp; Ride
      </Link>
      <Suspense fallback={<HeaderNavLinks pathname={null} />}>
        <HeaderNav />
      </Suspense>
      <div className="ml-auto flex items-center gap-1">
        <Suspense>
          <Odometer />
        </Suspense>
        <form action={logout}>
          <button
            type="submit"
            aria-label="Sign out"
            className="grid size-11 place-items-center rounded-full text-dim transition-colors hover:text-foreground active:scale-95"
          >
            <LogOut className="size-[18px]" />
          </button>
        </form>
      </div>
    </header>
  );
}

async function Odometer() {
  const latest = await getLatest();
  if (!latest) return null;
  return (
    <span className="font-num text-[13px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
      Odo
      <b className="ml-1 text-[15px] font-semibold text-foreground tabular-nums">
        {formatKm(latest.kilometrage)}
      </b>
    </span>
  );
}
