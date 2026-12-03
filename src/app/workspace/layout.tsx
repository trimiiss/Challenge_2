import Link from "next/link";
import { Logo } from "@/components/Logo";
import { RegistryStatus } from "@/components/RegistryStatus";

export const metadata = { title: "Workspace" };

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/workspace" aria-label="ReLoop Passport workspace home">
            <Logo subtitle="Refurbisher workspace · demo" />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Workspace">
            <RegistryStatus compact />
            <Link href="/workspace" className="btn btn-ghost hidden sm:inline-flex">
              Passports
            </Link>
            <Link href="/workspace/new" className="btn btn-primary">
              New passport
            </Link>
          </nav>
        </div>
      </header>
      <div className="border-b border-warn/20 bg-warn-soft">
        <p className="mx-auto max-w-6xl px-4 py-1.5 text-xs text-warn">
          Proof of concept. All products, organisations and documents are fictional demo data. Not a certification or legal compliance tool.
        </p>
      </div>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
