import Link from "next/link";
import { EMPTY_INPUT, PassportForm } from "@/components/PassportForm";

export const metadata = { title: "New passport" };

export default function NewPassportPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/workspace" className="text-sm text-ink-3 hover:text-ink">
          ← Passports
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">New passport</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-3">
          Everything except private notes becomes public in the Compellio Registry. Record what you know, attach what supports it, and leave unknowns
          empty — readers will see them as unknown, not as verified.
        </p>
      </div>
      <PassportForm mode={{ kind: "create" }} initial={EMPTY_INPUT} />
    </div>
  );
}
