/**
 * FiberMinute — Fiber Network RPC adapter
 *
 * Talks to a Fiber node (fnn) JSON-RPC endpoint, e.g. a local testnet node:
 *   fnn -c config.yml   (RPC typically http://127.0.0.1:8227)
 *
 * Methods follow the Fiber node RPC surface documented at
 * https://www.fiber.world/docs  (node_info, list_channels,
 * new_invoice, send_payment, open_channel, shutdown_channel).
 * Amounts on the Fiber RPC are in shannons (1 CKB = 100,000,000 shannons),
 * encoded as hex strings in most fnn RPCs.
 *
 * When no RPC URL is configured the UI runs in clearly-labelled demo mode
 * and simulates channel payments locally. Nothing here fakes a real payment:
 * every real call below is a genuine JSON-RPC POST to the URL the user enters.
 */
(function (global) {
  "use strict";
  const SHANNONS_PER_CKB = 100000000n;

  function ckbToShannonHex(ckb) {
    // Accept fractional CKB (e.g. 1.2) without float drift beyond 8 dp.
    const [whole, frac = ""] = String(ckb).split(".");
    const shannons = BigInt(whole || "0") * SHANNONS_PER_CKB +
      BigInt((frac + "00000000").slice(0, 8) || "0");
    return "0x" + shannons.toString(16);
  }

  class FiberAdapter {
    constructor(rpcUrl) {
      this.rpcUrl = (rpcUrl || "").trim().replace(/\/$/, "");
      this.id = 0;
    }
    get configured() { return /^https?:\/\//i.test(this.rpcUrl); }

    async call(method, params) {
      if (!this.configured) throw new Error("No Fiber RPC URL configured");
      const res = await fetch(this.rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: ++this.id, method, params: params || [] }),
      });
      if (!res.ok) throw new Error("Fiber RPC HTTP " + res.status);
      const json = await res.json();
      if (json.error) throw new Error("Fiber RPC error: " + JSON.stringify(json.error));
      return json.result;
    }

    /** Node identity, version, peers, channel counts. Safe read-only probe. */
    nodeInfo() { return this.call("node_info", []); }

    /** Channels known to this node (optionally only with one peer). */
    listChannels(peerId) {
      return this.call("list_channels", peerId ? [{ peer_id: peerId }] : [{}]);
    }

    /** Open a channel to a peer pubkey, funding it with `ckb` CKB. */
    openChannel(peerPubkey, ckb) {
      return this.call("open_channel", [{
        pubkey: peerPubkey,
        funding_amount: ckbToShannonHex(ckb),
        public: true,
      }]);
    }

    /** Create an invoice the student pays for one micropayment tick. */
    newInvoice(ckb, description, expirySeconds) {
      return this.call("new_invoice", [{
        amount: ckbToShannonHex(ckb),
        currency: "Fibt", // Fiber testnet invoice currency prefix
        description: description || "FiberMinute session tick",
        expiry: "0x" + (expirySeconds || 3600).toString(16),
      }]);
    }

    /** Pay an invoice (encoded invoice string from new_invoice). */
    sendPayment(invoice) {
      return this.call("send_payment", [{ invoice }]);
    }

    /** Cooperatively close a channel, settling the final balance on CKB. */
    shutdownChannel(channelId) {
      return this.call("shutdown_channel", [{ channel_id: channelId, force: false }]);
    }
  }

  global.FiberAdapter = FiberAdapter;
  global.FiberMinuteUnits = { ckbToShannonHex };
})(typeof window !== "undefined" ? window : globalThis);
