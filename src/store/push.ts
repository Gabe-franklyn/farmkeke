// Recheck permission at launch. Only token ownership survives a restart.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { PushStatus } from "@/features/push/push";

type PushStore = {
  status: PushStatus | null;
  token: string | null;
  /** The person the token is registered to on the server */
  tokenUserId: string | null;
  setStatus: (status: PushStatus) => void;
  setRegistered: (token: string | null, userId: string | null) => void;
};

export const usePush = create<PushStore>()(
  persist(
    (set) => ({
      status: null,
      token: null,
      tokenUserId: null,
      setStatus: (status) => set({ status }),
      setRegistered: (token, tokenUserId) => set({ token, tokenUserId }),
    }),
    {
      name: "farmkeke-push",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ token, tokenUserId }) => ({ token, tokenUserId }),
    },
  ),
);
