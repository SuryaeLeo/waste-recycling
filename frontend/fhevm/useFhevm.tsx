"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eip1193Provider } from "ethers";
import { GenericStringStorage } from "./GenericStringStorage";
import { createFhevmInstance } from "./internal/fhevm";
import { FhevmInstance } from "./fhevmTypes";

export const useFhevm = ({ provider }: { provider: Eip1193Provider | undefined }) => {
  const [instance, setInstance] = useState<FhevmInstance | undefined>(undefined);
  const [status, setStatus] = useState<string>("idle");
  const abortCtrl = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!provider) return;
    const ctrl = new AbortController();
    abortCtrl.current = ctrl;
    setStatus("creating");
    createFhevmInstance({ provider, mockChains: { 31337: "http://localhost:8545" }, signal: ctrl.signal, onStatusChange: setStatus })
      .then((inst) => setInstance(inst))
      .catch((e) => console.error(e));
    return () => ctrl.abort();
  }, [provider]);

  const storage = useMemo(() => new GenericStringStorage("wr-kps"), []);

  return { instance, status, storage };
};


