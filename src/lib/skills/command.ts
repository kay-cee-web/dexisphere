import { ALL_SKILLS, docFor, skillName } from "@/data/skills";

/** "/lead-sweep Austin dentists" → the slug and what was typed after it. */
const COMMAND = /^\/([a-z0-9-]+)(?:\s+([\s\S]*))?$/i;

/**
 * A skill's `/slug` is our shorthand, not the agent's: the backend has never
 * seen the catalogue, so a bare "/lead-sweep" reaches it as noise (an agent
 * was once created with exactly that as its brief). Before a message or a
 * brief leaves the app, the slug becomes the skill written out — what it does,
 * its steps and what to hand back — followed by whatever the user added.
 * Anything that isn't a known skill goes through untouched.
 */
export function expandSkillCommand(text: string): string {
  const match = COMMAND.exec(text.trim());
  const skill = match && ALL_SKILLS.find((item) => item.slug === match[1].toLowerCase());
  if (!skill) return text;

  const doc = docFor(skill.slug);
  const extra = (match[2] ?? "").trim();
  return [
    `Use the "${skillName(skill)}" skill: ${skill.description}`,
    ...(doc ? ["", "Steps:", ...doc.steps.map((step, i) => `${i + 1}. ${step}`), "", `Hand back: ${doc.output}`] : []),
    "",
    extra ? `Details: ${extra}` : "Ask me for anything you need before you start.",
  ].join("\n");
}
