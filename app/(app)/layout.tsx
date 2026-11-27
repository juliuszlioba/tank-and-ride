import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { TabBar, TabBarLinks } from "@/components/header-nav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col px-5 pt-2 pb-32 md:px-8 md:pb-16">{children}</main>
      {/* usePathname() is request data, so it needs a boundary; the fallback looks the same. */}
      <Suspense fallback={<TabBarLinks pathname={null} />}>
        <TabBar />
      </Suspense>
    </div>
  );
}
