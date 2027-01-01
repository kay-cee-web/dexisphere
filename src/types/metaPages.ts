/** A Facebook Page connected for Messenger (and its Instagram account, when it has one). */
export type MetaPage = {
  id: string;
  pageId: string;
  name: string;
  picture: string;
  instagram: { id: string; username: string; picture: string } | null;
  agentId: string | null;
  agentName: string;
  /** Its messages come into the inbox (the app is subscribed to the Page). */
  isActive: boolean;
  answerMessenger: boolean;
  answerInstagram: boolean;
  canBook: boolean;
  /** Why it stopped working, in Meta's words or ours. */
  error: string;
  /** Messenger and Instagram message conversations. */
  conversations: number;
  comments: MetaComments;
};

/**
 * Comment replies on the Page's posts (and its Instagram account's).
 * `mode`: reply = a public reply under the comment; dm = a private message
 * with the answer plus `publicText` under the comment ("comment-to-DM").
 * `allowed` is false until the Facebook sign-in granted comment permissions
 * (null for Instagram when the Page has no Instagram account).
 */
export type MetaComments = {
  on: boolean;
  mode: "reply" | "dm";
  publicText: string;
  defaultText: string;
  keywords: string;
  allowed: { facebook: boolean; instagram: boolean | null };
  count: number;
};

/** `GET /meta/pages`: `ready` = the server has Dexisphere's Meta app keys. */
export type MetaPagesState = { ready: boolean; connect: string; pages: MetaPage[] };

export type MetaPageInput = Partial<Pick<MetaPage, "isActive" | "agentId" | "answerMessenger" | "answerInstagram" | "canBook">> & {
  commentsOn?: boolean;
  commentMode?: MetaComments["mode"];
  commentPublicText?: string;
  commentKeywords?: string;
};
