import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

/**
 * Chunk size kept safely below Android Keystore / iOS Keychain 2048-byte limit
 * so full Supabase JWT sessions (access_token + refresh_token + user metadata)
 * are stored 100% encrypted inside `expo-secure-store` without truncation.
 */
const CHUNK_SIZE = 1800;

const memoryFallback = new Map<string, string>();

function sanitizeKey(rawKey: string): string {
  return rawKey.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function chunkCountKey(baseKey: string): string {
  return `${baseKey}__chunks`;
}

function chunkItemKey(baseKey: string, index: number): string {
  return `${baseKey}__c_${index}`;
}

async function clearChunksNative(safeKey: string): Promise<void> {
  const countStr = await SecureStore.getItemAsync(chunkCountKey(safeKey));
  if (!countStr) return;

  const count = parseInt(countStr, 10);
  if (!Number.isNaN(count) && count > 0) {
    const removals: Promise<void>[] = [];
    for (let i = 0; i < count; i += 1) {
      removals.push(SecureStore.deleteItemAsync(chunkItemKey(safeKey, i)));
    }
    await Promise.all(removals);
  }
  await SecureStore.deleteItemAsync(chunkCountKey(safeKey));
}

export const secureAuthStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          return window.localStorage.getItem(key);
        }
      } catch {}
      return memoryFallback.get(key) ?? null;
    }

    try {
      const safeKey = sanitizeKey(key);
      const countStr = await SecureStore.getItemAsync(chunkCountKey(safeKey));

      if (countStr) {
        const count = parseInt(countStr, 10);
        if (Number.isNaN(count) || count <= 0) return null;

        const parts: string[] = [];
        for (let i = 0; i < count; i += 1) {
          const piece = await SecureStore.getItemAsync(chunkItemKey(safeKey, i));
          if (piece === null) return null;
          parts.push(piece);
        }
        return parts.join("");
      }

      return await SecureStore.getItemAsync(safeKey);
    } catch (err) {
      console.warn("[secureAuthStorage] Failed to read SecureStore item:", err);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem(key, value);
          return;
        }
      } catch {}
      memoryFallback.set(key, value);
      return;
    }

    try {
      const safeKey = sanitizeKey(key);
      await clearChunksNative(safeKey);

      if (value.length <= CHUNK_SIZE) {
        await SecureStore.setItemAsync(safeKey, value);
        return;
      }

      // Remove single-key entry if previously stored unchunked
      await SecureStore.deleteItemAsync(safeKey);

      const chunks: string[] = [];
      for (let offset = 0; offset < value.length; offset += CHUNK_SIZE) {
        chunks.push(value.slice(offset, offset + CHUNK_SIZE));
      }

      await Promise.all(
        chunks.map((chunk, idx) =>
          SecureStore.setItemAsync(chunkItemKey(safeKey, idx), chunk)
        )
      );
      await SecureStore.setItemAsync(
        chunkCountKey(safeKey),
        String(chunks.length)
      );
    } catch (err) {
      console.warn("[secureAuthStorage] Failed to write SecureStore item:", err);
    }
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.removeItem(key);
          return;
        }
      } catch {}
      memoryFallback.delete(key);
      return;
    }

    try {
      const safeKey = sanitizeKey(key);
      await clearChunksNative(safeKey);
      await SecureStore.deleteItemAsync(safeKey);
    } catch (err) {
      console.warn("[secureAuthStorage] Failed to delete SecureStore item:", err);
    }
  },
};
