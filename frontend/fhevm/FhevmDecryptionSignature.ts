import { ethers } from "ethers";
import { GenericStringStorage } from "./GenericStringStorage";
import { FhevmInstance } from "./fhevmTypes";

function _timestampNow(): number {
  return Math.floor(Date.now() / 1000);
}

class FhevmDecryptionSignatureStorageKey {
  #key: string;
  constructor(instance: FhevmInstance, contractAddresses: string[], userAddress: string, publicKey?: string) {
    const emptyEIP712 = instance.createEIP712(
      publicKey ?? ethers.ZeroAddress,
      (contractAddresses as `0x${string}`[]).sort(),
      0,
      0
    );
    const hash = ethers.TypedDataEncoder.hash(
      emptyEIP712.domain,
      { UserDecryptRequestVerification: emptyEIP712.types.UserDecryptRequestVerification },
      emptyEIP712.message
    );
    this.#key = `${userAddress}:${hash}`;
  }
  get key() { return this.#key; }
}

export class FhevmDecryptionSignature {
  #publicKey: string;
  #privateKey: string;
  #signature: string;
  #startTimestamp: number;
  #durationDays: number;
  #userAddress: `0x${string}`;
  #contractAddresses: `0x${string}`[];
  #eip712: any;

  private constructor(p: any) {
    this.#publicKey = p.publicKey;
    this.#privateKey = p.privateKey;
    this.#signature = p.signature;
    this.#startTimestamp = p.startTimestamp;
    this.#durationDays = p.durationDays;
    this.#userAddress = p.userAddress;
    this.#contractAddresses = p.contractAddresses;
    this.#eip712 = p.eip712;
  }

  get privateKey() { return this.#privateKey; }
  get publicKey() { return this.#publicKey; }
  get signature() { return this.#signature; }
  get contractAddresses() { return this.#contractAddresses; }
  get startTimestamp() { return this.#startTimestamp; }
  get durationDays() { return this.#durationDays; }
  get userAddress() { return this.#userAddress; }

  isValid(): boolean {
    return _timestampNow() < this.#startTimestamp + this.#durationDays * 24 * 60 * 60;
  }

  static fromJSON(json: unknown) {
    const data = typeof json === "string" ? JSON.parse(json) : json;
    return new FhevmDecryptionSignature(data);
  }

  toJSON() {
    return {
      publicKey: this.#publicKey,
      privateKey: this.#privateKey,
      signature: this.#signature,
      startTimestamp: this.#startTimestamp,
      durationDays: this.#durationDays,
      userAddress: this.#userAddress,
      contractAddresses: this.#contractAddresses,
      eip712: this.#eip712,
    };
  }

  static async loadFromGenericStringStorage(
    storage: GenericStringStorage,
    instance: FhevmInstance,
    contractAddresses: string[],
    userAddress: string,
    publicKey?: string
  ): Promise<FhevmDecryptionSignature | null> {
    try {
      const key = new FhevmDecryptionSignatureStorageKey(instance, contractAddresses, userAddress, publicKey).key;
      const result = await storage.getItem(key);
      if (!result) return null;
      const kps = FhevmDecryptionSignature.fromJSON(result);
      return kps.isValid() ? kps : null;
    } catch {
      return null;
    }
  }

  static async new(
    instance: FhevmInstance,
    contractAddresses: string[],
    publicKey: string,
    privateKey: string,
    signer: ethers.Signer
  ): Promise<FhevmDecryptionSignature | null> {
    try {
      const userAddress = (await signer.getAddress()) as `0x${string}`;
      const startTimestamp = _timestampNow();
      const durationDays = 365;
      const eip712 = instance.createEIP712(publicKey, contractAddresses as `0x${string}`[], startTimestamp, durationDays);
      const signature = await signer.signTypedData(
        eip712.domain,
        { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification },
        eip712.message
      );
      return new FhevmDecryptionSignature({
        publicKey,
        privateKey,
        contractAddresses: contractAddresses as `0x${string}`[],
        startTimestamp,
        durationDays,
        signature,
        eip712,
        userAddress,
      });
    } catch {
      return null;
    }
  }

  static async loadOrSign(
    instance: FhevmInstance,
    contractAddresses: string[],
    signer: ethers.Signer,
    storage: GenericStringStorage,
    keyPair?: { publicKey: string; privateKey: string }
  ): Promise<FhevmDecryptionSignature | null> {
    const userAddress = (await signer.getAddress()) as `0x${string}`;
    const cached = await FhevmDecryptionSignature.loadFromGenericStringStorage(
      storage,
      instance,
      contractAddresses,
      userAddress,
      keyPair?.publicKey
    );
    if (cached) return cached;

    const { publicKey, privateKey } = keyPair ?? instance.generateKeypair();
    const sig = await FhevmDecryptionSignature.new(instance, contractAddresses, publicKey, privateKey, signer);
    if (!sig) return null;

    const key = new FhevmDecryptionSignatureStorageKey(instance, contractAddresses, userAddress, keyPair?.publicKey).key;
    await storage.setItem(key, JSON.stringify(sig));
    return sig;
  }
}


