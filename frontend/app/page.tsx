"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ethers } from "ethers";
import { useWasteRecycling } from "@/hooks/useWasteRecycling";
import { useFhevm } from "@/fhevm/useFhevm";
import Link from "next/link";

export default function Page() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(undefined);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>(undefined);
  const [readonly, setReadonly] = useState<ethers.ContractRunner | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      const w = (window as any).ethereum as ethers.Eip1193Provider;
      setProvider(w);
      const rpc = new ethers.BrowserProvider(w);
      rpc.getNetwork().then((n) => setChainId(Number(n.chainId))).catch(() => {});
      rpc.getSigner().then((s) => setSigner(s)).catch(() => {});
      setReadonly(rpc);
    }
  }, []);

  const { instance, status, storage } = useFhevm({ provider });
  const sameChain = useRef<(cid: number | undefined) => boolean>(() => true);
  const sameSigner = useRef<(s: ethers.JsonRpcSigner | undefined) => boolean>(() => true);
  useEffect(() => { sameChain.current = (cid) => cid === chainId; }, [chainId]);
  useEffect(() => { sameSigner.current = (s) => s === signer; }, [signer]);
  const [signerAddress, setSignerAddress] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (!signer) { setSignerAddress(undefined); return; }
    signer.getAddress().then(setSignerAddress).catch(() => setSignerAddress(undefined));
  }, [signer]);

  const wr = useWasteRecycling({
    instance,
    storage,
    chainId,
    ethersSigner: signer,
    ethersReadonlyProvider: readonly,
    eip1193Provider: provider,
    sameChain,
    sameSigner,
  });

  const [form, setForm] = useState({ category: 1, timestamp: Math.floor(Date.now()/1000), cid: "", weight: 0, factor: 1 });

  const styles = {
    container: {
      minHeight: "100vh",
      padding: "40px 24px",
    },
    innerContainer: {
      maxWidth: "1100px",
      margin: "0 auto",
    },
    header: {
      textAlign: "center" as const,
      marginBottom: "48px",
    },
    title: {
      fontSize: "48px",
      fontWeight: "800",
      color: "white",
      marginBottom: "12px",
      textShadow: "0 2px 10px rgba(0,0,0,0.2)",
    },
    subtitle: {
      fontSize: "18px",
      color: "rgba(255,255,255,0.9)",
      fontWeight: "500",
    },
    nav: {
      textAlign: "center" as const,
      marginBottom: "32px",
    },
    navLink: {
      display: "inline-block",
      padding: "12px 24px",
      background: "rgba(255,255,255,0.95)",
      color: "#667eea",
      textDecoration: "none",
      borderRadius: "8px",
      fontWeight: "600",
      fontSize: "14px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      transition: "all 0.3s ease",
    },
    card: {
      background: "rgba(255,255,255,0.95)",
      borderRadius: "16px",
      padding: "28px",
      marginBottom: "24px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
      backdropFilter: "blur(10px)",
    },
    cardTitle: {
      fontSize: "22px",
      fontWeight: "700",
      color: "#2d3748",
      marginBottom: "20px",
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    statusGrid: {
      display: "grid",
      gridTemplateColumns: "160px 1fr",
      gap: "12px",
      fontSize: "14px",
    },
    statusLabel: {
      fontWeight: "600",
      color: "#4a5568",
    },
    statusValue: {
      color: "#2d3748",
      fontFamily: "Monaco, monospace",
      fontSize: "13px",
      wordBreak: "break-all" as const,
    },
    formGrid: {
      display: "grid",
      gap: "16px",
      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      marginBottom: "20px",
    },
    buttonGroup: {
      display: "flex",
      gap: "12px",
      flexWrap: "wrap" as const,
      marginTop: "16px",
    },
    statusMessage: {
      marginTop: "12px",
      padding: "12px",
      background: "#f7fafc",
      borderRadius: "8px",
      fontSize: "13px",
      color: "#4a5568",
      minHeight: "20px",
    },
    dataDisplay: {
      background: "#f7fafc",
      padding: "12px",
      borderRadius: "8px",
      marginBottom: "12px",
      fontSize: "13px",
      fontFamily: "Monaco, monospace",
      wordBreak: "break-all" as const,
    },
    icon: {
      fontSize: "24px",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.innerContainer}>
        <header style={styles.header}>
          <h1 style={styles.title}>♻️ Waste Recycling</h1>
          <p style={styles.subtitle}>Privacy-Preserving Recycling Points with FHEVM Encryption</p>
        </header>

        <nav style={styles.nav}>
          <Link href="/guide" style={styles.navLink}>📖 View User Guide</Link>
        </nav>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <span style={styles.icon}>📡</span>
            Connection Status
          </h2>
          <div style={styles.statusGrid}>
            <div style={styles.statusLabel}>Wallet Address</div>
            <div style={styles.statusValue}>{signerAddress ?? (signer ? "Connected" : (provider ? "No signer" : "No provider"))}</div>
            <div style={styles.statusLabel}>Chain ID</div>
            <div style={styles.statusValue}>{chainId ?? "-"}</div>
            <div style={styles.statusLabel}>FHEVM Status</div>
            <div style={styles.statusValue}>{status}</div>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <span style={styles.icon}>📝</span>
            Submit Recycling Record
          </h2>
          <div style={styles.formGrid}>
            <label>
              Category
              <input type="number" value={form.category} onChange={(e)=>setForm({ ...form, category: Number(e.target.value) })} />
            </label>
            <label>
              Timestamp
              <input type="number" value={form.timestamp} onChange={(e)=>setForm({ ...form, timestamp: Number(e.target.value) })} />
            </label>
            <label>
              Proof CID
              <input value={form.cid} onChange={(e)=>setForm({ ...form, cid: e.target.value })} placeholder="IPFS CID or reference" />
            </label>
            <label>
              Weight (kg)
              <input type="number" value={form.weight} onChange={(e)=>setForm({ ...form, weight: Number(e.target.value) })} />
            </label>
            <label>
              Type Factor
              <input type="number" value={form.factor} onChange={(e)=>setForm({ ...form, factor: Number(e.target.value) })} />
            </label>
          </div>
          <button disabled={!wr.canSubmit} onClick={()=>wr.submit(form)}>Submit Record</button>
          {(wr.submitStatus || wr.message) && <div style={styles.statusMessage}>{wr.submitStatus || wr.message}</div>}
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <span style={styles.icon}>🏆</span>
            Your Total Points
          </h2>
          <div style={styles.dataDisplay}>
            <strong>Encrypted Handle:</strong> {wr.pointsHandle ?? "-"}
          </div>
          <div style={styles.dataDisplay}>
            <strong>Decrypted Value:</strong> {wr.clearPoints !== undefined ? String(wr.clearPoints) : "-"}
          </div>
          <div style={styles.buttonGroup}>
            <button disabled={!wr.canDecrypt} onClick={wr.decryptPoints}>🔓 Decrypt Points</button>
            <button disabled={!wr.canRefresh} onClick={wr.refreshPointsHandle}>🔄 Refresh</button>
          </div>
          {(wr.decryptStatus || wr.refreshStatus) && <div style={styles.statusMessage}>{wr.decryptStatus || wr.refreshStatus}</div>}
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <span style={styles.icon}>👨‍💼</span>
            Admin Panel
          </h2>
          <div style={styles.dataDisplay}>
            <strong>Contract Address:</strong> {wr.contractAddress ?? "-"}
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" as const }}>
            <input 
              placeholder="Enter Record ID" 
              value={wr.adminRecordId} 
              onChange={(e)=>wr.setAdminRecordId(e.target.value)}
              style={{ flex: "1", minWidth: "200px" }}
            />
            <button disabled={!wr.canApprove} onClick={()=>wr.approve(Number(wr.adminRecordId))}>✅ Approve Record</button>
          </div>
          {wr.approveStatus && <div style={styles.statusMessage}>{wr.approveStatus}</div>}
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>
            <span style={styles.icon}>📊</span>
            Leaderboard
          </h2>
          <div style={styles.buttonGroup}>
            <button onClick={()=>wr.fetchLeaderboard([1,2,3,4,5])}>🔍 Fetch Top Users</button>
          </div>
          {wr.leaderUsers.length > 0 && (
            <div style={styles.dataDisplay}>
              <strong>Top Users:</strong><br />
              {wr.leaderUsers.map((u, i) => <div key={i}>{i+1}. {u}</div>)}
            </div>
          )}
          {(wr.leaderStatus || wr.aggregateStatus) && <div style={styles.statusMessage}>{wr.leaderStatus || wr.aggregateStatus}</div>}
        </section>
      </div>
    </div>
  );
}


