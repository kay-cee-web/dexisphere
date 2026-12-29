"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { WorkspaceMark } from "@/components/workspaces/WorkspaceMark";
import { ROLE_HELP, roleWithArticle } from "@/data/workspaces";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { extractApiError } from "@/lib/api/errors";
import { rememberRedirect } from "@/lib/auth/session";
import { reloadInto } from "@/lib/workspaces/current";
import { acceptInvite, fetchInvite } from "@/services/workspaceMembers";

/**
 * `/invite/{token}`: what the link joins, then Join with the account you're
 * signed in with. A guest signs in or signs up first and comes back here, so
 * joining always happens with the person's own login.
 */
export function InviteJoin({ token }: { token: string }) {
  const router = useRouter();
  const { status, user } = useAuth();
  const preview = useAsync(() => fetchInvite(token), [token], "This invite link doesn't work");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const back = `/invite/${token}`;

  function goSignIn(path: "/login" | "/register" | "/email-verify") {
    rememberRedirect(back);
    router.push(path);
  }

  async function join() {
    setJoining(true);
    setError("");
    try {
      const { message } = await acceptInvite(token);
      toast.success(message);
      // Joining makes it the active workspace on the server.
      reloadInto("/");
    } catch (err) {
      setError(extractApiError(err, "Could not join the workspace"));
      setJoining(false);
    }
  }

  if (preview.status === "loading" || status === "loading") {
    return (
      <Card floating className="grid w-full max-w-md justify-items-center gap-3 px-6 py-12">
        <Spinner className="size-6 text-muted" label="Opening the invite" />
      </Card>
    );
  }

  if (preview.status === "error" || !preview.data) {
    return (
      <Card floating className="grid w-full max-w-md justify-items-center gap-3 px-6 py-10 text-center">
        <span className="grid size-11 place-items-center rounded-[12px] bg-bad-soft text-bad [&_svg]:size-5">
          <CircleAlert aria-hidden />
        </span>
        <h1 className="font-display text-xl font-semibold">This invite doesn&apos;t work</h1>
        <p className="text-sm text-muted">{preview.error}</p>
        <Link href="/" className="text-sm font-medium text-accent underline-offset-2 hover:underline">
          Go to Dexisphere
        </Link>
      </Card>
    );
  }

  const { workspace, invitedBy, role, email } = preview.data;
  const verified = Boolean(user?.email_verified_at);
  const wrongAccount = Boolean(email && user?.email && email.toLowerCase() !== user.email.toLowerCase());

  return (
    <Card floating className="grid w-full max-w-md gap-6 px-6 py-8 sm:px-8">
      <div className="grid justify-items-center gap-3 text-center">
        <WorkspaceMark name={workspace.name} className="size-14 rounded-2xl text-xl shadow-float" />
        <p className="text-sm text-muted">{invitedBy ? `${invitedBy} invited you to join` : "You're invited to join"}</p>
        <h1 className="font-display text-2xl font-semibold">{workspace.name}</h1>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <Users className="size-4" />
          {workspace.membersCount} {workspace.membersCount === 1 ? "member" : "members"} · you join as{" "}
          {roleWithArticle(role)}
        </p>
        <p className="max-w-[40ch] text-xs text-muted">{ROLE_HELP[role]}. Its work uses the owner&apos;s tokens, not yours.</p>
      </div>

      {error && <Alert>{error}</Alert>}

      {email && (
        <p className="rounded-xl bg-raised/60 px-3 py-2.5 text-center text-xs text-muted">
          Sent to <span className="font-medium text-ink">{email}</span>. It opens only for that address.
        </p>
      )}

      {status === "authenticated" && wrongAccount ? (
        <p className="text-center text-sm text-muted">
          You&apos;re signed in as {user?.email}. Sign out and sign in as {email} to join.
        </p>
      ) : status === "authenticated" && verified ? (
        <div className="grid gap-2">
          <Button variant="cta" block loading={joining} onClick={() => void join()}>
            Join {workspace.name}
          </Button>
          <p className="text-center text-xs text-muted">Joining as {user?.email}</p>
        </div>
      ) : status === "authenticated" ? (
        <Button variant="cta" block onClick={() => goSignIn("/email-verify")}>
          Verify your email to join
        </Button>
      ) : (
        <div className="grid gap-2">
          <Button variant="cta" block onClick={() => goSignIn("/login")}>
            Sign in to join
          </Button>
          <Button variant="secondary" block onClick={() => goSignIn("/register")}>
            Create a free account
          </Button>
          <p className="text-center text-xs text-muted">You&apos;ll come straight back here to join.</p>
        </div>
      )}
    </Card>
  );
}
