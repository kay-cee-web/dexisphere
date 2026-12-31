import { platformShort } from "@/data/meetingPlatforms";
import { TextCell } from "./cells";

const NOTE_WORDS: Record<string, string> = {
  scheduled: "Note taker booked",
  joining: "Note taker joining",
  waiting_room: "Waiting to be let in",
  recording: "Taking notes",
  processing: "Writing the notes",
  failed: "No notes",
};

/** An appointment's video call: where, the join link, and how its notes are coming along. */
export function CallCell({ platform, url, notetaker, meeting, zoomMade = false }: {
  platform: string;
  zoomMade?: boolean;
  url: string;
  notetaker: boolean;
  meeting: { status: string; noteId: string } | null;
}) {
  if (!platform && !url) return <TextCell value="" />;
  const notes = meeting?.status === "done" && meeting.noteId
    ? null
    : meeting ? NOTE_WORDS[meeting.status] : platform === "ebunode" || notetaker ? "Notes after the call" : zoomMade ? "Made on your Zoom" : "";

  return (
    <span className="grid gap-0.5 text-sm">
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="relative z-10 w-fit whitespace-nowrap font-medium text-accent hover:underline">
          {platformShort(platform) || "Join link"}
        </a>
      ) : (
        <span className="text-ink">{platformShort(platform)}</span>
      )}
      {meeting?.status === "done" && meeting.noteId ? (
        <a href={`/notes?note=${meeting.noteId}`} className="relative z-10 w-fit text-xs text-good hover:underline">Notes ready</a>
      ) : notes ? (
        <span className="text-xs text-muted">{notes}</span>
      ) : null}
    </span>
  );
}
