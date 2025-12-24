import { x402ResourceServer } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { paymentProxy } from "@x402/next";
import { facilitator } from "./lib/facilitator";

const resourceServer = new x402ResourceServer(facilitator)
  .register("eip155:8453", new ExactEvmScheme())
  .onBeforeVerify(async (ctx) => {
    console.log("Pre-settle check:");
    console.log({ ctx });
  });

export const proxy = paymentProxy(
  {
    "/api/hello": {
      accepts: {
        scheme: "exact",
        price: "$0.01",
        network: "eip155:8453",
        payTo: "0x2F19b7bE1cF5a9ffDD35015a0f1e407E66E645c5",
      },
      description: "Hello world!",
    },
  },
  resourceServer
);

// Configure which paths the middleware should run on
export const config = {
  matcher: ["/api/:path*"],
};
