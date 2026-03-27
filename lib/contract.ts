/**
 * Soroban TipContract Client
 *
 * Handles building, simulating, signing (via Freighter), and submitting
 * contract invocations for the TipFlow smart contract.
 */

import * as StellarSdk from "@stellar/stellar-sdk";

// ─── Config from env ───────────────────────────────────────────────
const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID!;
const RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ||
  "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ||
  "Test SDF Network ; September 2015";

// Soroban RPC client
const sorobanServer = new StellarSdk.rpc.Server(RPC_URL);

// ─── Helpers ───────────────────────────────────────────────────────

/** Convert a normal number (e.g. 1.5 XLM) to an i128 ScVal (in stroops). */
function amountToI128(amount: number): StellarSdk.xdr.ScVal {
  // Soroban token amounts are in 7-decimal stroops (1 XLM = 10_000_000 stroops)
  const stroops = BigInt(Math.round(amount * 1e7));
  return StellarSdk.nativeToScVal(stroops, { type: "i128" });
}

/** Convert a Stellar G… public key to a Soroban Address ScVal. */
function addressToScVal(address: string): StellarSdk.xdr.ScVal {
  return new StellarSdk.Address(address).toScVal();
}

// ─── Transaction result polling ────────────────────────────────────

async function pollTransaction(
  txHash: string,
  maxAttempts = 30
): Promise<StellarSdk.rpc.Api.GetTransactionResponse> {
  for (let i = 0; i < maxAttempts; i++) {
    const result = await sorobanServer.getTransaction(txHash);
    if (result.status !== "NOT_FOUND") {
      return result;
    }
    // Wait 1 second between polls
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Transaction confirmation timed out");
}

// ─── Main API ──────────────────────────────────────────────────────

export interface TipResult {
  success: boolean;
  txHash: string;
  error?: string;
}

/**
 * Send a tip through the smart contract.
 *
 * Flow:
 * 1. Fetch the sender's account from Soroban RPC
 * 2. Build a transaction calling `tip(from, to, amount)`
 * 3. Simulate to get resource estimates
 * 4. Assemble the prepared transaction
 * 5. Sign with Freighter
 * 6. Submit and poll for result
 */
export async function sendTip(
  fromPublicKey: string,
  toPublicKey: string,
  amountXLM: number
): Promise<TipResult> {
  try {
    // 1. Load the sender account
    const account = await sorobanServer.getAccount(fromPublicKey);

    // 2. Build the contract call
    const contract = new StellarSdk.Contract(CONTRACT_ID);

    const transaction = new StellarSdk.TransactionBuilder(account, {
      fee: "1000000", // 0.1 XLM max fee — Soroban txns cost more
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call(
          "tip",
          addressToScVal(fromPublicKey),
          addressToScVal(toPublicKey),
          amountToI128(amountXLM)
        )
      )
      .setTimeout(60)
      .build();

    // 3. Simulate
    const simulated = await sorobanServer.simulateTransaction(transaction);

    if (StellarSdk.rpc.Api.isSimulationError(simulated)) {
      const errMsg =
        simulated.error ||
        "Transaction simulation failed";
      throw new Error(String(errMsg));
    }

    // 4. Assemble (attaches resource footprint, auth, etc.)
    const prepared = StellarSdk.rpc.assembleTransaction(
      transaction,
      simulated
    ).build();

    // 5. Sign with Freighter
    const { signTransaction } = await import("@stellar/freighter-api");

    const signResult = await signTransaction(prepared.toXDR(), {
      networkPassphrase: NETWORK_PASSPHRASE,
    });

    if (signResult.error) {
      throw new Error(
        typeof signResult.error === "string"
          ? signResult.error
          : (signResult.error as { message?: string }).message || "Signing rejected"
      );
    }

    const signedXdr = signResult.signedTxXdr;
    if (!signedXdr) {
      throw new Error("No signed transaction returned from Freighter");
    }

    const signedTx = StellarSdk.TransactionBuilder.fromXDR(
      signedXdr,
      NETWORK_PASSPHRASE
    ) as StellarSdk.Transaction;

    // 6. Submit
    const submitResult = await sorobanServer.sendTransaction(signedTx);

    if (submitResult.status === "ERROR") {
      throw new Error(
        `Submit failed: ${submitResult.errorResult?.toXDR("base64") || "Unknown error"}`
      );
    }

    // 7. Poll for confirmation
    const confirmation = await pollTransaction(submitResult.hash);

    if (confirmation.status === "SUCCESS") {
      return {
        success: true,
        txHash: submitResult.hash,
      };
    } else {
      throw new Error(
        `Transaction failed on-chain: ${confirmation.status}`
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send tip";
    return {
      success: false,
      txHash: "",
      error: message,
    };
  }
}

/**
 * Read the contract config (admin, token, fee_bps, platform).
 * This is a read-only call — no signing needed.
 */
export async function getContractConfig(): Promise<{
  admin: string;
  token: string;
  feeBps: number;
  platform: string;
} | null> {
  try {
    const account = new StellarSdk.Account(
      "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF", // Dummy source for read-only
      "0"
    );

    const contract = new StellarSdk.Contract(CONTRACT_ID);

    const transaction = new StellarSdk.TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(contract.call("get_config"))
      .setTimeout(30)
      .build();

    const simulated = await sorobanServer.simulateTransaction(transaction);

    if (StellarSdk.rpc.Api.isSimulationError(simulated)) {
      throw new Error("Failed to read config");
    }

    if (
      StellarSdk.rpc.Api.isSimulationSuccess(simulated) &&
      simulated.result
    ) {
      const resultVal = simulated.result.retval;
      const configMap = StellarSdk.scValToNative(resultVal);

      return {
        admin: configMap.admin || "",
        token: configMap.token || "",
        feeBps: Number(configMap.fee_bps || 0),
        platform: configMap.platform || "",
      };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Get the Stellar Expert/StellarChain explorer URL for a transaction hash.
 */
export function getExplorerUrl(txHash: string): string {
  const isTestnet = NETWORK_PASSPHRASE.includes("Test");
  if (isTestnet) {
    return `https://stellar.expert/explorer/testnet/tx/${txHash}`;
  }
  return `https://stellar.expert/explorer/public/tx/${txHash}`;
}
