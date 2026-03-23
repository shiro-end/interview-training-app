import { useCallback } from "react";
import { useAppContext, type Candidate } from "@/context/AppContext";

type CandidatePayload = Omit<Candidate, "id" | "createdAt">;

export function useCandidates() {
  const { state } = useAppContext();
  return { data: state.candidates, isLoading: false };
}

export function useCandidate(id: string) {
  const { state } = useAppContext();
  const candidate = state.candidates.find((c) => c.id === id);
  return { data: candidate, isLoading: false };
}

export function useCreateCandidateHook() {
  const { dispatch } = useAppContext();

  const mutateAsync = useCallback(
    async ({ data }: { data: CandidatePayload }) => {
      const candidate: Candidate = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: "ADD_CANDIDATE", payload: candidate });
      return candidate;
    },
    [dispatch],
  );

  return { mutateAsync, isPending: false };
}

export function useUpdateCandidateHook() {
  const { dispatch, state } = useAppContext();

  const mutateAsync = useCallback(
    async ({ id, data }: { id: string; data: CandidatePayload }) => {
      const existing = state.candidates.find((c) => c.id === id);
      if (!existing) throw new Error("候補者が見つかりません");
      const updated: Candidate = {
        ...existing,
        ...data,
      };
      dispatch({ type: "UPDATE_CANDIDATE", payload: updated });
      return updated;
    },
    [dispatch, state.candidates],
  );

  return { mutateAsync, isPending: false };
}

export function useDeleteCandidateHook() {
  const { dispatch } = useAppContext();

  const mutateAsync = useCallback(
    async ({ id }: { id: string }) => {
      dispatch({ type: "DELETE_CANDIDATE", payload: id });
    },
    [dispatch],
  );

  return { mutateAsync, isPending: false };
}
