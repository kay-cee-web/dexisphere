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
  conversations: number;
};

/** `GET /meta/pages`: `ready` = the server has Dexisphere's Meta app keys. */
export type MetaPagesState = { ready: boolean; connect: string; pages: MetaPage[] };

export type MetaPageInput = Partial<Pick<MetaPage, "isActive" | "agentId" | "answerMessenger" | "answerInstagram" | "canBook">>;
