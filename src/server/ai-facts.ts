import "server-only";
import { getPolicyVersion, getPrivacyFacts } from "@/config/deployment";
import type { WorkspaceAi } from "@/components/editor/types";
import { aiSettingsEditable, getAiConnection } from "./ai/connection-settings";
import { getActiveConsent } from "./services/consent";

/** The public AI facts needed to show privacy notes and request current consent. */
export async function aiFactsFor(userId: string, email?: string): Promise<WorkspaceAi> {
  const consent = await getActiveConsent(userId, "ai_processing");
  const facts = getPrivacyFacts();
  const connection = getAiConnection();
  const consentCurrent = consent?.policyVersion === facts.policyVersion;
  const consentChange = consent && !consentCurrent && connection.revision
    ? (consent.policyVersion === getPolicyVersion(connection.previousRevision ?? null) ? connection.change : "connection")
    : undefined;
  return {
    policyVersion: facts.policyVersion,
    configured: facts.aiConfigured,
    isMock: facts.aiIsMock,
    providerName: facts.providerDisplayName,
    noTrainingConfirmed: facts.providerNoTrainingConfirmed,
    consentCurrent,
    consentChange,
    modelName: connection.revision && facts.aiConfigured ? connection.model : undefined,
    settingsEditable: Boolean(email && aiSettingsEditable() && email.toLowerCase() === process.env.TRUEDRAFT_DESKTOP_EMAIL?.toLowerCase()),
  };
}
