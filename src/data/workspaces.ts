import { BookOpen, CheckSquare, Coins, LayoutTemplate, Mail, MessageSquare, Search, Users, type LucideIcon } from "lucide-react";
import type { InviteRole, LimitKey, WorkspaceRole } from "@/types/workspace";

export const ROLE_LABEL: Record<WorkspaceRole, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

/** What each role can do, said the way the picker shows it. */
export const ROLE_HELP: Record<InviteRole, string> = {
  admin: "Works in it and manages members and invite links",
  editor: "Works with every agent, record and connection",
  viewer: "Sees everything, changes nothing",
};

/** "an admin", "an editor", "a viewer", "the owner". */
export const roleWithArticle = (role: WorkspaceRole) =>
  role === "owner" ? "the owner" : `${role === "viewer" ? "a" : "an"} ${ROLE_LABEL[role].toLowerCase()}`;

export const INVITE_ROLES: InviteRole[] = ["editor", "viewer", "admin"];

export const WORKSPACE_SETTINGS_HREF = "/settings?section=workspace";
export const MEMBERS_HREF = "/settings?section=members";
export const ALLOCATION_HREF = "/settings?section=allocation";

/** Every limit a workspace holds, in the order shown, with its icon and title. */
export const LIMITS: { key: LimitKey; title: string; Icon: LucideIcon }[] = [
  { key: "tokens", title: "AI tokens", Icon: Coins },
  { key: "emails", title: "Emails", Icon: Mail },
  { key: "sms", title: "SMS", Icon: MessageSquare },
  { key: "funnels", title: "Funnels", Icon: LayoutTemplate },
  { key: "leads", title: "Customer searches", Icon: Search },
  { key: "tasks", title: "Tasks", Icon: CheckSquare },
  { key: "teams", title: "Team members", Icon: Users },
  { key: "knowledge", title: "Knowledge space (MB)", Icon: BookOpen },
];
