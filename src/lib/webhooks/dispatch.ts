import crypto from "crypto";

export function signWebhookPayload(secret: string, payload: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function dispatchWebhook(input: {
  url: string;
  secret: string;
  event: string;
  payload: Record<string, unknown>;
}) {
  const body = JSON.stringify({
    event: input.event,
    data: input.payload,
    timestamp: new Date().toISOString(),
  });

  const signature = signWebhookPayload(input.secret, body);

  const response = await fetch(input.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Webhook-Signature": signature,
      "X-Webhook-Event": input.event,
    },
    body,
  });

  return {
    statusCode: response.status,
    success: response.ok,
  };
}
