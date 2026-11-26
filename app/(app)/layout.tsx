import { SiteHeader } from "@/components/site-header";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4">
      <SiteHeader />
      <main className="flex flex-1 flex-col gap-8 py-8">{children}</main>
    </div>
  );
}
