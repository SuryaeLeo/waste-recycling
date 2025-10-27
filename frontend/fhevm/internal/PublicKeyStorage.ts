import { GenericStringStorage } from "../GenericStringStorage";

export async function publicKeyStorageGet(
  aclAddress: `0x${string}`
): Promise<{ publicKey: string; publicParams: string }> {
  const storage = new GenericStringStorage("fhevm-public-keys");
  const key = `acl:${aclAddress}`;
  const result = await storage.getItem(key);
  if (result) {
    try {
      return JSON.parse(result);
    } catch {}
  }
  return { publicKey: "", publicParams: "" };
}

export async function publicKeyStorageSet(
  aclAddress: `0x${string}`,
  publicKey: string,
  publicParams: string
) {
  const storage = new GenericStringStorage("fhevm-public-keys");
  const key = `acl:${aclAddress}`;
  await storage.setItem(key, JSON.stringify({ publicKey, publicParams }));
}


