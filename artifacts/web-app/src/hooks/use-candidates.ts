import { useQueryClient } from "@tanstack/react-query";
import {
  useListCandidates,
  useCreateCandidate,
  useUpdateCandidate,
  useDeleteCandidate,
  useGetCandidate,
  getListCandidatesQueryKey,
  getGetCandidateQueryKey,
} from "@workspace/api-client-react";

export function useCandidates() {
  return useListCandidates();
}

export function useCandidate(id: string) {
  return useGetCandidate(id);
}

export function useCreateCandidateHook() {
  const queryClient = useQueryClient();
  return useCreateCandidate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      },
    },
  });
}

export function useUpdateCandidateHook() {
  const queryClient = useQueryClient();
  return useUpdateCandidate({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(variables.id) });
      },
    },
  });
}

export function useDeleteCandidateHook() {
  const queryClient = useQueryClient();
  return useDeleteCandidate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      },
    },
  });
}
