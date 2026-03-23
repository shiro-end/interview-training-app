import { useQueryClient } from "@tanstack/react-query";
import {
  useListSessions,
  useCreateSession,
  useGetSession,
  useDeleteSession,
  useEndSession,
  useSendMessage,
  useGetSessionFeedback,
  getListSessionsQueryKey,
  getGetSessionQueryKey,
  getGetSessionFeedbackQueryKey,
} from "@workspace/api-client-react";

export function useSessions() {
  return useListSessions();
}

export function useSession(id: string) {
  return useGetSession(id);
}

export function useCreateSessionHook() {
  const queryClient = useQueryClient();
  return useCreateSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
      },
    },
  });
}

export function useEndSessionHook() {
  const queryClient = useQueryClient();
  return useEndSession({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(variables.id) });
      },
    },
  });
}

export function useSendMessageHook() {
  const queryClient = useQueryClient();
  return useSendMessage({
    mutation: {
      onSuccess: (data, variables) => {
        // Refetch session to get the newly appended messages
        queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(variables.id) });
      },
    },
  });
}

export function useSessionFeedback(id: string) {
  return useGetSessionFeedback(id);
}
