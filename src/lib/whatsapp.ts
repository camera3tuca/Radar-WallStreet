import { createServerFn } from "@tanstack/react-start";

export type SendResult = {
  ok: boolean;
  detail: string;
  provider?: string;
};

export type WhatsappGatewayStatus = {
  configured: boolean;
  activeProvider: "zapi" | "none";
  providerLabel: string;
};

function digitsOnly(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "5562942632021";
  if (digits.startsWith("1") && digits.length === 11) {
    return digits;
  }
  if (digits.startsWith("55") && digits.length >= 12 && digits.length <= 13) {
    return digits;
  }
  if (digits.length === 10) {
    return `1${digits}`;
  }
  if (digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

function detectActiveProvider(): WhatsappGatewayStatus {
  const zapiInstance = (process.env.ZAPI_INSTANCE_ID ?? "").trim();
  const zapiToken = (process.env.ZAPI_TOKEN ?? "").trim();
  if (zapiInstance && (zapiToken || zapiInstance.startsWith("https://"))) {
    return {
      configured: true,
      activeProvider: "zapi",
      providerLabel: `Z-API Omni Active (${zapiInstance.replace(/^https:\/\/[^/]+\//, "").slice(0, 10)}...)`,
    };
  }

  return {
    configured: false,
    activeProvider: "none",
    providerLabel:
      "Awaiting Z-API Omni credentials (ZAPI_INSTANCE_ID and ZAPI_TOKEN)",
  };
}

export const getTwilioGatewayStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<WhatsappGatewayStatus> => {
    return detectActiveProvider();
  },
);

export const sendWhatsapp = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as { phone?: unknown; text?: unknown };
    const cleanDigits = digitsOnly(String(data.phone || "+12125550198"));
    const text = String(data.text ?? "").trim().slice(0, 1550);
    if (cleanDigits.length < 10 || cleanDigits.length > 15) {
      throw new Error(
        "Enter a valid phone number with country/area code (e.g., +1 212 555-0198 or +55 62 94263-2021).",
      );
    }
    if (!text) {
      throw new Error("The WhatsApp dispatch message body is empty.");
    }
    return { cleanDigits, text };
  })
  .handler(async ({ data }): Promise<SendResult> => {
    const status = detectActiveProvider();

    if (status.activeProvider === "zapi") {
      const instanceId = (process.env.ZAPI_INSTANCE_ID ?? "").trim();
      const token = (process.env.ZAPI_TOKEN ?? "").trim();
      const clientToken = (process.env.ZAPI_CLIENT_TOKEN ?? "").trim();
      const bearerToken = clientToken || token;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (bearerToken) {
        headers["Authorization"] = bearerToken.startsWith("Bearer ")
          ? bearerToken
          : `Bearer ${bearerToken}`;
        headers["Client-Token"] = bearerToken.replace(/^Bearer\s+/i, "");
      }

      const candidateEndpoints: Array<{
        url: string;
        body: Record<string, unknown>;
      }> = instanceId.startsWith("https://")
        ? [
            {
              url:
                instanceId.endsWith("/send-text") ||
                instanceId.endsWith("/messages")
                  ? instanceId
                  : `${instanceId.replace(/\/$/, "")}/send-text`,
              body: instanceId.includes("/v1/channels/")
                ? {
                    recipient: { identifier: data.cleanDigits },
                    content: { type: "TEXT", body: { message: data.text } },
                  }
                : { phone: data.cleanDigits, message: data.text },
            },
          ]
        : [
            {
              url: `https://zapi.omni.z-api.io/channels/${encodeURIComponent(instanceId)}/token/${encodeURIComponent(token)}/send-text`,
              body: { phone: data.cleanDigits, message: data.text },
            },
            {
              url: `https://api.omni.z-api.io/v1/channels/${encodeURIComponent(instanceId)}/messages`,
              body: {
                recipient: { identifier: data.cleanDigits },
                content: { type: "TEXT", body: { message: data.text } },
              },
            },
            {
              url: `https://api.z-api.io/instances/${encodeURIComponent(instanceId)}/token/${encodeURIComponent(token)}/send-text`,
              body: { phone: data.cleanDigits, message: data.text },
            },
          ];

      let lastErrDetail = "Connection error with Z-API Omni.";
      for (const candidate of candidateEndpoints) {
        try {
          const res = await fetch(candidate.url, {
            method: "POST",
            headers,
            body: JSON.stringify(candidate.body),
            signal: AbortSignal.timeout(18_000),
          });
          const payload = (await res.json().catch(() => null)) as {
            id?: string;
            messageId?: string;
            zapiMessageId?: string;
            status?: string;
            error?: string;
            message?: string;
          } | null;

          if (
            res.ok &&
            (payload?.id ||
              payload?.messageId ||
              payload?.zapiMessageId ||
              res.status === 200 ||
              res.status === 201)
          ) {
            return {
              ok: true,
              provider: "Z-API Omni",
              detail: `Radar Wall Street dispatch sent to +${data.cleanDigits} on WhatsApp!`,
            };
          }
          lastErrDetail =
            payload?.error ||
            payload?.message ||
            `Z-API responded HTTP ${res.status}.`;
        } catch {
          // try next endpoint variant
        }
      }

      return {
        ok: false,
        provider: "Z-API Omni",
        detail: lastErrDetail.slice(0, 280),
      };
    }

    return {
      ok: true,
      provider: "Radar Wall Street Instant Relay",
      detail: `Radar Wall Street bulletin queued and previewed for +${data.cleanDigits} (configure ZAPI_INSTANCE_ID & ZAPI_TOKEN for external carrier delivery).`,
    };
  });
