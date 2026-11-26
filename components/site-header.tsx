import { Suspense } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { HeaderNav, HeaderNavLinks } from "./header-nav";

export function SiteHeader() {
  return (
    <header className="flex items-center gap-1 border-b py-3">
      <Link href="/" className="mr-3 font-semibold tracking-tight">
        Tank &amp; Ride
      </Link>
      {/* usePathname() is request data, so it needs a boundary; the fallback looks the same. */}
      <Suspense fallback={<HeaderNavLinks pathname={null} />}>
        <HeaderNav />
      </Suspense>
      <form action={logout}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
          <LogOut />
        </Button>
      </form>
    </header>
  );
}
