"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/records", label: "Records" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const from = pathname === "/records" ? "/records" : "/";

  return (
    <header className="flex items-center gap-1 border-b py-3">
      <Link href="/" className="mr-3 font-semibold tracking-tight">
        Tank &amp; Ride
      </Link>
      <nav className="flex items-center gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              pathname === link.href ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <Link href={`/records/new?from=${from}`} className={buttonVariants()}>
          <Plus />
          <span className="hidden sm:inline">Add</span>
          <span className="sr-only sm:hidden">Add fill-up</span>
        </Link>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
            <LogOut />
          </Button>
        </form>
      </div>
    </header>
  );
}
