"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/records", label: "Records" },
];

export function HeaderNav() {
  return <HeaderNavLinks pathname={usePathname()} />;
}

export function HeaderNavLinks({ pathname }: { pathname: string | null }) {
  const from = pathname === "/records" ? "/records" : "/";
  return (
    <>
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
      <Link href={`/records/new?from=${from}`} className={cn(buttonVariants(), "ml-auto")}>
        <Plus />
        <span className="hidden sm:inline">Add</span>
        <span className="sr-only sm:hidden">Add fill-up</span>
      </Link>
    </>
  );
}
