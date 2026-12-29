import { StatGrid } from "@/components/ui/StatGrid";
import type { WorkspaceMember } from "@/types/workspace";

/** Members by role, pending email invites and open links: Ebunode's three counts. */
export function MembersStats({ members, pending, links }: { members: WorkspaceMember[] | null; pending: number; links: number }) {
  const count = (role: WorkspaceMember["role"]) => members?.filter((m) => m.role === role).length ?? 0;

  return (
    <StatGrid
      skeletons={3}
      className="lg:grid-cols-3"
      stats={[
        {
          label: "Members",
          value: members ? String(members.length) : "",
          note: `${count("owner")} owner · ${count("admin")} admin · ${count("editor")} editor · ${count("viewer")} viewer`,
        },
        { label: "Pending", value: String(pending), note: "email invites" },
        { label: "Links", value: String(links), note: "open invite links" },
      ]}
    />
  );
}
