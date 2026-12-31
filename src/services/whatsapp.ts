import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toTemplate, toWhatsappState } from "@/lib/whatsapp/normalize";
import type { TemplateInput, WhatsappState, WhatsappTemplate } from "@/types/whatsapp";

/** WhatsApp on an agent's phone line: Meta's sign-up for bought numbers, and templates (`/agents/{id}/phone/whatsapp…`). */
const base = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/phone/whatsapp`;

export async function fetchWhatsapp(agentId: string): Promise<WhatsappState> {
  const { data } = await api.get(base(agentId));
  assertEnvelope(data, "Could not check WhatsApp");
  return toWhatsappState(data?.whatsapp);
}

/** Points the number's texts at Dexisphere so Meta's code shows here, and answers what the Facebook window needs. */
export async function startWhatsapp(agentId: string, name: string): Promise<WhatsappState> {
  const { data } = await api.post(`${base(agentId)}/start`, { name });
  assertEnvelope(data, "Could not start WhatsApp's sign-up");
  return toWhatsappState(data?.whatsapp);
}

export async function finishWhatsapp(agentId: string, wabaId: string, name: string): Promise<{ message: string; state: WhatsappState }> {
  const { data } = await api.post(`${base(agentId)}/finish`, { waba_id: wabaId, name: name.trim() || undefined });
  assertEnvelope(data, "Could not put the number on WhatsApp");
  return { message: toText(data?.message), state: toWhatsappState(data?.whatsapp) };
}

export async function disconnectWhatsapp(agentId: string): Promise<{ message: string; state: WhatsappState }> {
  const { data } = await api.delete(base(agentId));
  assertEnvelope(data, "Could not take the number off WhatsApp");
  return { message: toText(data?.message), state: toWhatsappState(data?.whatsapp) };
}

export async function fetchTemplates(agentId: string): Promise<WhatsappTemplate[]> {
  const { data } = await api.get(`${base(agentId)}/templates`);
  assertEnvelope(data, "Could not load the templates");
  return Array.isArray(data?.templates) ? data.templates.map(toTemplate) : [];
}

export async function createTemplate(agentId: string, input: TemplateInput): Promise<{ message: string; template: WhatsappTemplate }> {
  const { data } = await api.post(`${base(agentId)}/templates`, input);
  assertEnvelope(data, "Could not create the template");
  return { message: toText(data?.message), template: toTemplate(data?.template) };
}

export async function deleteTemplate(agentId: string, templateId: string): Promise<string> {
  const { data } = await api.delete(`${base(agentId)}/templates/${encodeURIComponent(templateId)}`);
  assertEnvelope(data, "Could not delete the template");
  return toText(data?.message) || "Template deleted.";
}
