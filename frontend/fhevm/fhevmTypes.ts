import type { Eip1193Provider } from "ethers";

export type FhevmInstance = {
  generateKeypair: () => { publicKey: string; privateKey: string };
  getPublicKey: () => string;
  getPublicParams: (bits: number) => string;
  createEncryptedInput: (contract: string, user: string) => {
    add32: (v: number) => void;
    add64: (v: number | bigint) => void;
    encrypt: () => Promise<{ handles: string[]; inputProof: string }>;
  };
  createEIP712: (
    publicKey: string,
    contractAddresses: `0x${string}`[],
    startTimestamp: number,
    durationDays: number
  ) => any;
  userDecrypt: (
    items: { handle: string; contractAddress: `0x${string}` }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: `0x${string}`[],
    userAddress: `0x${string}`,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, string | bigint | boolean>>;
};

export type FhevmInstanceConfig = {
  network: Eip1193Provider | string;
  publicKey: string;
  publicParams: string;
};


