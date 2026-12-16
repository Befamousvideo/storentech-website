import { RETENTION_PERIOD } from "@/lib/privacy-placeholders";
import { chatTranscriptRetentionDays } from "@/lib/chat/purge";
import {
  deleteHubSpotCallbackCopiesForEmail,
  purgeExpiredHubSpotCallbackCopies,
} from "@/lib/chat/hubspot-callback";

/**
 * Resend delivers the callback email to the notify inbox. There is no API
 * to delete Vincent's mailbox copy, so privacy copy does not promise
 * automated email deletion. Mailbox cleanup is a regular runbook for
 * subject "Ask a Question callback request".
 */
export function callbackMailboxRetentionRunbook() {
  return {
    subject: "Ask a Question callback request",
    retainFor: RETENTION_PERIOD,
    action:
      "Notification emails are kept in the business mailbox and deleted as part of regular mailbox cleanup within the retention period, or when a privacy request names the sender.",
  };
}

export async function purgeExpiredCallbackCopies(
  env: NodeJS.ProcessEnv = process.env,
) {
  const days = chatTranscriptRetentionDays(env);
  const hubspot = await purgeExpiredHubSpotCallbackCopies(env, days);
  return {
    hubspot,
    mailbox: { skipped: true as const, ...callbackMailboxRetentionRunbook() },
  };
}

export async function deleteCallbackCopiesForEmail(
  email: string,
  env: NodeJS.ProcessEnv = process.env,
) {
  const hubspot = await deleteHubSpotCallbackCopiesForEmail(email, env);
  return {
    hubspot,
    mailbox: { skipped: true as const, ...callbackMailboxRetentionRunbook() },
  };
}
