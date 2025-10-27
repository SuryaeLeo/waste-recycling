"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { WasteRecyclingABI } from "@/abi/WasteRecyclingABI";
import { WasteRecyclingAddresses } from "@/abi/WasteRecyclingAddresses";

type WRInfo = { abi: typeof WasteRecyclingABI.abi; address?: `0x${string}`; chainId?: number; chainName?: string };

function getByChainId(chainId: number | undefined): WRInfo {
  if (!chainId) return { abi: WasteRecyclingABI.abi };
  const entry = (WasteRecyclingAddresses as any)[String(chainId)];
  if (!entry || !entry.address || entry.address === ethers.ZeroAddress) return { abi: WasteRecyclingABI.abi, chainId };
  return { address: entry.address, chainId: entry.chainId ?? chainId, chainName: entry.chainName, abi: WasteRecyclingABI.abi };
}

export const useWasteRecycling = (parameters: {
  instance: FhevmInstance | undefined;
  storage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(signer: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const { instance, storage, chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = parameters;

  const wr = useMemo(() => getByChainId(chainId), [chainId]);
  const wrRef = useRef<WRInfo | undefined>(wr);
  useEffect(() => { wrRef.current = wr; }, [wr]);

  const [message, setMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState<string>("");
  const [decryptStatus, setDecryptStatus] = useState<string>("");
  const [refreshStatus, setRefreshStatus] = useState<string>("");
  const [approveStatus, setApproveStatus] = useState<string>("");
  const [leaderStatus, setLeaderStatus] = useState<string>("");
  const [aggregateStatus, setAggregateStatus] = useState<string>("");
  const [handle, setHandle] = useState<string | undefined>(undefined);
  const [clear, setClear] = useState<string | bigint | boolean | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [adminRecordId, setAdminRecordId] = useState("");
  const [aggHandle, setAggHandle] = useState<string | undefined>(undefined);
  const [aggClear, setAggClear] = useState<string | bigint | boolean | undefined>(undefined);
  const [leaderUsers, setLeaderUsers] = useState<string[]>([]);

  // When the encrypted handle changes, clear previous decrypted value so the Decrypt button is enabled again
  useEffect(() => {
    setClear(undefined);
    setDecryptStatus("");
  }, [handle]);

  const isDeployed = useMemo(() => Boolean(wr.address) && wr.address !== ethers.ZeroAddress, [wr.address]);
  const canRefresh = useMemo(() => wr.address && ethersReadonlyProvider && !isRefreshing, [wr.address, ethersReadonlyProvider, isRefreshing]);
  const canDecrypt = useMemo(() => wr.address && instance && ethersSigner && handle && clear === undefined && !isRefreshing && !isDecrypting, [wr.address, instance, ethersSigner, handle, clear, isRefreshing, isDecrypting]);
  const canSubmit = useMemo(() => wr.address && instance && ethersSigner && !isSubmitting, [wr.address, instance, ethersSigner, isSubmitting]);
  const canApprove = useMemo(() => wr.address && ethersSigner && !isApproving && adminRecordId.trim().length > 0, [wr.address, ethersSigner, isApproving, adminRecordId]);

  const formatError = (e: unknown): string => {
    try {
      if (e && typeof e === "object") {
        const anyErr = e as any;
        if (anyErr.reason) return String(anyErr.reason);
        if (anyErr.error?.message) return String(anyErr.error.message);
        if (anyErr.data?.message) return String(anyErr.data.message);
        if (anyErr.message) return String(anyErr.message);
      }
      return String(e);
    } catch {
      return "Unknown error";
    }
  };

  const refreshPointsHandle = useCallback(() => {
    if (!wr.address || !ethersReadonlyProvider) { setRefreshStatus("Cannot refresh: contract or provider unavailable"); return; }
    setIsRefreshing(true);
    setRefreshStatus("Refreshing points handle...");
    const contract = new ethers.Contract(wr.address, wr.abi, ethersReadonlyProvider);
    if (!ethersSigner) { setIsRefreshing(false); setRefreshStatus("Cannot refresh: wallet not connected"); return; }
    ethersSigner.getAddress()
      .then((addr) => contract.getUserPoints(addr))
      .then((h: string) => { setHandle(h); setRefreshStatus("Refreshed points handle"); })
      .catch((e) => { setRefreshStatus(`Refresh failed: ${formatError(e)}`); })
      .finally(() => setIsRefreshing(false));
  }, [wr.address, wr.abi, ethersReadonlyProvider, ethersSigner]);

  useEffect(() => { refreshPointsHandle(); }, [refreshPointsHandle]);

  const decryptPoints = useCallback(() => {
    if (!wr.address) { setDecryptStatus("Cannot decrypt: contract not available"); return; }
    if (!instance) { setDecryptStatus("Cannot decrypt: FHEVM not initialized"); return; }
    if (!ethersSigner) { setDecryptStatus("Cannot decrypt: wallet not connected"); return; }
    if (!handle) { setDecryptStatus("Cannot decrypt: no handle to decrypt"); return; }
    setIsDecrypting(true);
    setDecryptStatus("Decrypting points...");
    const thisAddr = wr.address; const thisHandle = handle; const thisChain = chainId; const thisSigner = ethersSigner;
    const isStale = () => thisAddr !== wrRef.current?.address || !sameChain.current(thisChain) || !sameSigner.current(thisSigner);
    (async () => {
      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(instance, [thisAddr], ethersSigner, storage);
        if (!sig) { setMessage("Unable to build FHEVM decryption signature"); setDecryptStatus("Decrypt failed: missing signature"); return; }
        const res = await instance.userDecrypt([{ handle: thisHandle, contractAddress: thisAddr }], sig.privateKey, sig.publicKey, sig.signature, sig.contractAddresses, sig.userAddress, sig.startTimestamp, sig.durationDays);
        if (isStale()) return;
        setClear(res[thisHandle]);
        setDecryptStatus("Decrypted successfully");
      } catch (e) {
        setDecryptStatus(`Decrypt failed: ${formatError(e)}`);
      } finally { setIsDecrypting(false); }
    })();
  }, [wr.address, instance, ethersSigner, handle, chainId, sameChain, sameSigner, storage]);

  const submit = useCallback((data: { category: number; timestamp: number; cid: string; weight: number; factor: number; }) => {
    if (!wr.address) { setSubmitStatus("Cannot submit: contract not available"); return; }
    if (!instance) { setSubmitStatus("Cannot submit: FHEVM not initialized"); return; }
    if (!ethersSigner) { setSubmitStatus("Cannot submit: wallet not connected"); return; }
    setIsSubmitting(true);
    setSubmitStatus("Requesting wallet access...");
    const thisAddr = wr.address; const thisChain = chainId; const thisSigner = ethersSigner;
    const isStale = () => thisAddr !== wrRef.current?.address || !sameChain.current(thisChain) || !sameSigner.current(thisSigner);
    (async () => {
      try {
        const contract = new ethers.Contract(thisAddr, wr.abi, thisSigner);
        // Ensure wallet is connected and permissioned
        try { await (thisSigner.provider as any)?.send?.("eth_requestAccounts", []); } catch {}
        setSubmitStatus("Encrypting input...");
        const userAddress = await thisSigner.getAddress();
        const input = instance.createEncryptedInput(thisAddr, userAddress);
        input.add64(BigInt(data.weight));
        input.add32(Number(data.factor));
        const enc = await input.encrypt();
        if (isStale()) return;
        setSubmitStatus("Waiting for wallet signature...");
        const tx = await contract.submitRecord(Number(data.category), Number(data.timestamp), data.cid, enc.handles[0], enc.handles[1], enc.inputProof);
        setSubmitStatus("Submitted, waiting for confirmations...");
        const receipt = await tx.wait();
        refreshPointsHandle();
        setSubmitStatus(`Submitted successfully (tx: ${tx.hash})`);
      } catch (e) {
        setMessage("Submit failed");
        setSubmitStatus(`Submit failed: ${formatError(e)}`);
      } finally { setIsSubmitting(false); }
    })();
  }, [wr.address, wr.abi, instance, ethersSigner, chainId, sameChain, sameSigner, refreshPointsHandle]);

  const approve = useCallback((recordId: number) => {
    if (!wr.address) { setApproveStatus("Cannot approve: contract not available"); return; }
    if (!ethersSigner) { setApproveStatus("Cannot approve: wallet not connected"); return; }
    setIsApproving(true);
    setApproveStatus("Approving record...");
    const contract = new ethers.Contract(wr.address!, wr.abi, ethersSigner);
    contract.approveRecord(recordId)
      .then((tx: ethers.TransactionResponse) => tx.wait().then(()=>{
        refreshPointsHandle();
        setApproveStatus(`Approved successfully (tx: ${tx.hash})`);
      }))
      .catch((e)=> setApproveStatus(`Approve failed: ${formatError(e)}`))
      .finally(()=>setIsApproving(false));
  }, [wr.address, wr.abi, ethersSigner, refreshPointsHandle]);

  // Leaderboard (demo): fetch owners of given recordIds
  const fetchLeaderboard = useCallback((recordIds: number[]) => {
    if (!wr.address || !ethersReadonlyProvider) { setLeaderStatus("Cannot fetch: contract or provider unavailable"); return; }
    setLeaderStatus("Fetching top users...");
    const contract = new ethers.Contract(wr.address, wr.abi, ethersReadonlyProvider);
    contract.getTopUsers(recordIds)
      .then((users: string[]) => {
        // Deduplicate addresses – keep first occurrence
        const seen = new Set<string>();
        const unique: string[] = [];
        for (const u of users) {
          try {
            const addr = ethers.getAddress(u);
            if (!seen.has(addr)) { seen.add(addr); unique.push(addr); }
          } catch {
            // ignore invalid address formatting
          }
        }
        setLeaderUsers(unique);
        setLeaderStatus(`Fetched ${unique.length} unique users`);
      })
      .catch((e)=> setLeaderStatus(`Fetch failed: ${formatError(e)}`));
  }, [wr.address, wr.abi, ethersReadonlyProvider]);

  // Aggregate encrypted sum of users' points, then decrypt
  const fetchAggregateAndDecrypt = useCallback((users: string[]) => {
    if (!wr.address || !ethersReadonlyProvider) { setAggregateStatus("Cannot aggregate: contract or provider unavailable"); return; }
    if (!instance) { setAggregateStatus("Cannot aggregate: FHEVM not initialized"); return; }
    if (!ethersSigner) { setAggregateStatus("Cannot aggregate: wallet not connected"); return; }
    setAggregateStatus("Aggregating points...");
    const contract = new ethers.Contract(wr.address, wr.abi, ethersReadonlyProvider);
    contract.getAggregatePoints(users)
      .then((h: string) => {
        setAggHandle(h);
        (async () => {
          try {
            const sig = await FhevmDecryptionSignature.loadOrSign(instance, [wr.address!], ethersSigner, storage);
            if (!sig) { setMessage("Unable to build FHEVM decryption signature"); setAggregateStatus("Aggregate decrypt failed: missing signature"); return; }
            setAggregateStatus("Decrypting aggregate...");
            const res = await instance.userDecrypt([{ handle: h, contractAddress: wr.address! }], sig.privateKey, sig.publicKey, sig.signature, sig.contractAddresses, sig.userAddress, sig.startTimestamp, sig.durationDays);
            setAggClear(res[h]);
            setAggregateStatus("Aggregate decrypted successfully");
          } catch (e) {
            setAggregateStatus(`Aggregate decrypt failed: ${formatError(e)}`);
          }
        })();
      })
      .catch((e)=> setAggregateStatus(`Aggregate failed: ${formatError(e)}`));
  }, [wr.address, wr.abi, ethersReadonlyProvider, instance, ethersSigner, storage]);

  return {
    contractAddress: wr.address,
    message,
    submitStatus,
    decryptStatus,
    refreshStatus,
    approveStatus,
    leaderStatus,
    aggregateStatus,
    pointsHandle: handle,
    clearPoints: clear,
    canRefresh,
    canDecrypt,
    canSubmit,
    canApprove,
    refreshPointsHandle,
    decryptPoints,
    submit,
    approve,
    adminRecordId,
    setAdminRecordId,
    fetchLeaderboard,
    leaderUsers,
    fetchAggregateAndDecrypt,
    aggHandle,
    aggClear,
  };
};


