import { JsonRpcProvider } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";
import { FhevmInstance } from "../../fhevmTypes";

export const fhevmMockCreateInstance = async (parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: {
    ACLAddress: `0x${string}`;
    InputVerifierAddress: `0x${string}`;
    KMSVerifierAddress: `0x${string}`;
  };
}): Promise<FhevmInstance> => {
  const provider = new JsonRpcProvider(parameters.rpcUrl);
  const instance = await MockFhevmInstance.create(provider, provider, {
    aclContractAddress: parameters.metadata.ACLAddress,
    chainId: parameters.chainId,
    gatewayChainId: 55815,
    inputVerifierContractAddress: parameters.metadata.InputVerifierAddress,
    kmsContractAddress: parameters.metadata.KMSVerifierAddress,
    verifyingContractAddressDecryption: "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
    verifyingContractAddressInputVerification: "0x812b06e1CDCE800494b79fFE4f925A504a9A9810",
  });
  const anyInst: any = instance;
  const toHex = (bytes: Uint8Array): string => {
    let hex = "0x";
    for (const b of bytes) hex += b.toString(16).padStart(2, "0");
    return hex;
  };
  const wrapped: FhevmInstance = {
    generateKeypair: () => anyInst.generateKeypair(),
    getPublicKey: () => {
      const pk = anyInst.getPublicKey();
      if (!pk) return "";
      if (typeof pk === "string") return pk;
      if (pk.publicKey instanceof Uint8Array) return toHex(pk.publicKey);
      return String(pk);
    },
    getPublicParams: (bits: number) => {
      const pp = anyInst.getPublicParams(bits);
      if (typeof pp === "string") return pp;
      if (pp instanceof Uint8Array) return toHex(pp);
      return String(pp);
    },
    createEncryptedInput: (contract: string, user: string) => {
      const input = anyInst.createEncryptedInput(contract, user);
      return {
        add32: (v: number) => input.add32(v),
        add64: (v: number | bigint) => input.add64(v),
        encrypt: async () => {
          const res = await input.encrypt();
          return { handles: res.handles as string[], inputProof: res.inputProof as string };
        },
      };
    },
    createEIP712: (publicKey, contractAddresses, startTimestamp, durationDays) =>
      anyInst.createEIP712(publicKey, contractAddresses, startTimestamp, durationDays),
    userDecrypt: async (items, privateKey, publicKey, signature, contractAddresses, userAddress, startTimestamp, durationDays) => {
      const res = await anyInst.userDecrypt(items, privateKey, publicKey, signature, contractAddresses, userAddress, startTimestamp, durationDays);
      return res as Record<string, string | bigint | boolean>;
    },
  };
  return wrapped;
};


