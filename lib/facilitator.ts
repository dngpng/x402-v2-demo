import { generateJwt } from "@coinbase/cdp-sdk/auth";
import { HTTPFacilitatorClient } from "@x402/core/server";

async function createAuthHeader(
  method: "GET" | "POST",
  endpoint: "supported" | "verify" | "settle"
): Promise<{ Authorization: string }> {
  const token = await generateJwt({
    apiKeyId: process.env.CDP_API_KEY_ID!,
    apiKeySecret: process.env.CDP_API_KEY_SECRET!,
    requestMethod: method,
    requestHost: "api.cdp.coinbase.com",
    requestPath: `/platform/v2/x402/${endpoint}`,
  });
  return { Authorization: `Bearer ${token}` };
}

export const facilitator = new HTTPFacilitatorClient({
  url: "https://api.cdp.coinbase.com/platform/v2/x402",

  createAuthHeaders: async () => {
    return {
      verify: await createAuthHeader("POST", "verify"),
      settle: await createAuthHeader("POST", "settle"),
      supported: await createAuthHeader("GET", "supported"),
    };
  },
});
