"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gauge, List, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Gauge },
  { href: "/records", label: "Records", icon: List },
] as const;

function addHref(pathname: string | null) {
  return `/records/new?from=${pathname === "/records" ? "/records" : "/"}`;
}

const isForm = (pathname: string | null) =>
  pathname === "/records/new" || /^\/records\/[^/]+\/edit$/.test(pathname ?? "");

const tabText =
  "font-num text-sm font-semibold tracking-[0.14em] uppercase transition-[color,transform] active:scale-[0.96]";

/** Desktop: inline links next to the brand. */
export function HeaderNav() {
  return <HeaderNavLinks pathname={usePathname()} />;
}

export function HeaderNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="ml-6 hidden items-center gap-6 md:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          className={cn(
            tabText,
            "relative py-2 text-dim hover:text-foreground aria-[current=page]:text-foreground",
            "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-red after:transition-transform aria-[current=page]:after:scale-x-100",
          )}
        >
          {link.label}
        </Link>
      ))}
      <Link
        href={addHref(pathname)}
        className={cn(
          tabText,
          "flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-white hover:bg-red",
        )}
      >
        <Plus className="size-4" strokeWidth={2.6} />
        Fill-up
      </Link>
    </nav>
  );
}

/** Phone: bottom tab bar. Hidden on the form screens, which have their own Save bar. */
export function TabBar() {
  return <TabBarLinks pathname={usePathname()} />;
}

export function TabBarLinks({ pathname }: { pathname: string | null }) {
  if (isForm(pathname)) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-[1fr_1fr_1.3fr] gap-2 bg-gradient-to-t from-background from-70% to-transparent px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:hidden">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            tabText,
            "relative flex h-[52px] items-center justify-center gap-2 text-dim hover:text-foreground aria-[current=page]:text-foreground",
            "before:absolute before:top-0.5 before:left-1/2 before:h-[3px] before:w-[18px] before:-translate-x-1/2 before:rounded-full before:bg-red before:opacity-0 aria-[current=page]:before:opacity-100",
          )}
        >
          <Icon className="size-5" />
          {label}
        </Link>
      ))}
      <Link
        href={addHref(pathname)}
        className={cn(
          tabText,
          "flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-primary text-white hover:bg-red",
        )}
      >
        <Plus className="size-5" strokeWidth={2.6} />
        Fill-up
      </Link>
    </nav>
  );
}
