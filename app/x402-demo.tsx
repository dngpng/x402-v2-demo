"use client";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ExactEvmScheme } from "@x402/evm";
import { decodePaymentResponseHeader, wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { useState, useTransition } from "react";
import { useAccount, useWalletClient } from "wagmi";

export default function X402Demo() {
  const { isConnected, address } = useAccount();
  const { data: walletClient } = useWalletClient();

  const [error, setError] = useState<string>();
  const [response, setResponse] = useState<string>();
  const [payment, setPayment] = useState<{
    transaction: string;
    success: boolean;
  }>();

  const [isLoading, startTransition] = useTransition();

  const reset = () => {
    setError(undefined);
    setResponse(undefined);
    setPayment(undefined);
  };

  const handleRequest = () => {
    if (!isConnected || !walletClient || !address) {
      window.alert("Please connect your wallet");
      return;
    }

    reset();

    // Build client with multiple schemes
    const client = new x402Client()
      .register("eip155:*", new ExactEvmScheme({ ...walletClient, address }))
      .onBeforePaymentCreation(async (ctx) => {
        console.log("Pre-payment check:");
        console.log({ ctx });
      })
      .onAfterPaymentCreation(async (ctx) => {
        console.log("Post-payment check:");
        console.log({ ctx });
      });

    // If payment shield is available, we can use x402Client from payment shield sdk like this:
    // const client = new x402Client(PAYMENT_SHIELD_API_KEY);

    const fetchWithPayment = wrapFetchWithPayment(fetch, client);

    startTransition(async () => {
      try {
        const response = await fetchWithPayment("/api/hello", {
          method: "GET",
        });

        if (!response.ok) {
          setError(`Error: ${response.statusText}`);
          return;
        }

        const data = await response.json();

        // Optionally decode the payment response header
        const paymentResponse = response.headers.get("PAYMENT-RESPONSE");
        if (paymentResponse) {
          const decoded = decodePaymentResponseHeader(paymentResponse);
          console.log("Payment details:", decoded);
          setPayment(decoded);
        }

        console.log("Response data:", data);
        setResponse(JSON.stringify(data, null, 2));
      } catch (error) {
        setError(
          `Error: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    });
  };

  return (
    <div className="space-y-12">
      <h1 className="text-2xl font-bold">X402 Demo</h1>

      <div>
        <ConnectButton />
      </div>

      {isConnected && (
        <>
          {error && <div className="text-red-500 font-mono p-4">{error}</div>}
          {response && (
            <div className="space-y-4 p-4">
              <div className="text-green-500 font-mono">{response}</div>

              {payment && (
                <div className="text-gray-500 text-sm font-mono space-y-2">
                  Payment: {payment.success ? "Success" : "Failed"}
                  <br />
                  Tx:{" "}
                  <a
                    href={`https://basescan.org/tx/${payment.transaction}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:no-underline"
                  >
                    {payment.transaction}
                  </a>
                </div>
              )}
            </div>
          )}
          {!error && !response && (
            <div className="text-gray-500 font-mono p-4">
              Click the button to make a demo request
            </div>
          )}

          <button
            onClick={handleRequest}
            disabled={isLoading}
            className="bg-blue-500 text-white px-4 py-2 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
          >
            {isLoading ? "Loading..." : "Request"}
          </button>
          <button
            className="bg-gray-100 text-black  px-4 py-2 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 ml-4"
            onClick={() => {
              reset();
            }}
            disabled={isLoading}
          >
            Reset
          </button>
        </>
      )}
    </div>
  );
}
