import { isAddress, Eip1193Provider, JsonRpcProvider } from "ethers";
import { FhevmInstance, FhevmInstanceConfig } from "../fhevmTypes";
import { RelayerSDKLoader, isFhevmWindowType } from "./RelayerSDKLoader";
import { publicKeyStorageGet, publicKeyStorageSet } from "./PublicKeyStorage";

export class FhevmReactError extends Error {
  code: string;
  constructor(code: string, message?: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
    this.name = "FhevmReactError";
  }
}

const isFhevmInitialized = (): boolean => {
  if (!isFhevmWindowType(window, console.log)) return false;
  return (window as any).relayerSDK.__initialized__ === true;
};

async function getChainId(providerOrUrl: Eip1193Provider | string): Promise<number> {
  if (typeof providerOrUrl === "string") {
    const provider = new JsonRpcProvider(providerOrUrl);
    return Number((await provider.getNetwork()).chainId);
  }
  const chainId = await providerOrUrl.request({ method: "eth_chainId" });
  return Number.parseInt(chainId as string, 16);
}

async function getWeb3Client(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("web3_clientVersion", []);
    return version;
  } finally {
    rpc.destroy();
  }
}

async function getFHEVMRelayerMetadata(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("fhevm_relayer_metadata", []);
    return version;
  } finally {
    rpc.destroy();
  }
}

export const createFhevmInstance = async (parameters: {
  provider: Eip1193Provider | string;
  mockChains?: Record<number, string>;
  signal: AbortSignal;
  onStatusChange?: (status: "sdk-loading" | "sdk-loaded" | "sdk-initializing" | "sdk-initialized" | "creating") => void;
}): Promise<FhevmInstance> => {
  const { provider: providerOrUrl, signal, onStatusChange, mockChains } = parameters;

  const notify = (s: any) => onStatusChange?.(s);
  const throwIfAborted = () => { if (signal.aborted) throw new Error("aborted"); };

  const chainId = await getChainId(providerOrUrl);
  let rpcUrl = typeof providerOrUrl === "string" ? providerOrUrl : undefined;
  const mockMap: Record<number, string> = { 31337: "http://localhost:8545", ...(mockChains ?? {}) };

  if (mockMap[chainId]) {
    if (!rpcUrl) rpcUrl = mockMap[chainId];
    const version = await getWeb3Client(rpcUrl!);
    if (typeof version === "string" && version.toLowerCase().includes("hardhat")) {
      notify("creating");
      const fhevmMock = await import("./mock/fhevmMock");
      const metadata = await getFHEVMRelayerMetadata(rpcUrl!);
      const mockInstance = await fhevmMock.fhevmMockCreateInstance({ rpcUrl: rpcUrl!, chainId, metadata });
      throwIfAborted();
      return mockInstance;
    }
  }

  throwIfAborted();

  if (!isFhevmWindowType(window, console.log)) {
    notify("sdk-loading");
    const loader = new RelayerSDKLoader({ trace: console.log });
    await loader.load();
    throwIfAborted();
    notify("sdk-loaded");
  }

  if (!isFhevmInitialized()) {
    notify("sdk-initializing");
    const ok = await (window as any).relayerSDK.initSDK();
    (window as any).relayerSDK.__initialized__ = ok;
    if (!ok) throw new Error("initSDK failed");
    throwIfAborted();
    notify("sdk-initialized");
  }

  const relayerSDK = (window as any).relayerSDK;
  const aclAddress = relayerSDK.SepoliaConfig.aclContractAddress as string;
  if (typeof aclAddress !== "string" || !aclAddress.startsWith("0x")) {
    throw new Error(`Invalid ACL address: ${aclAddress}`);
  }

  const aclAddress0x = aclAddress as `0x${string}`;
  const pub = await publicKeyStorageGet(aclAddress0x);
  throwIfAborted();

  const config: FhevmInstanceConfig = {
    ...relayerSDK.SepoliaConfig,
    network: providerOrUrl,
    publicKey: pub.publicKey,
    publicParams: pub.publicParams,
  };

  notify("creating");
  const instance: FhevmInstance = await relayerSDK.createInstance(config);
  await publicKeyStorageSet(
    aclAddress0x,
    instance.getPublicKey(),
    instance.getPublicParams(2048)
  );
  throwIfAborted();
  return instance;
};


