import type { Metadata } from "next";
import Link from "next/link";
import { AuthBackdrop } from "@/components/auth/AuthBackdrop";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { InviteJoin } from "@/components/workspaces/InviteJoin";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Join a workspace",
  description: "You've been invited to a Dexisphere workspace.",
});

/** The link an owner or admin sends. Outside the signed-in shell, so a guest can read it first. */
export default async function InvitePage({ params }: PageProps<"/invite/[token]">) {
  const { token } = await params;

  return (
    <div className="relative isolate flex min-h-dvh flex-col px-4 py-5 sm:px-10">
      <AuthBackdrop />
      <header className="flex h-10 shrink-0 items-center justify-between gap-4">
        <Link href="/" aria-label="Dexisphere">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center py-8">
        <InviteJoin token={token} />
      </main>
    </div>
  );
}
