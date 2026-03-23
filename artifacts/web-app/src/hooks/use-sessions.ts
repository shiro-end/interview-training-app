import { useState, useEffect, useRef, useCallback } from "react";
import {
  sendChatMessage,
  generateFeedback,
  type CandidateLevel,
  type PersonalityType,
  type MessageRole,
} from "@workspace/api-client-react";
import { useAppContext, type Session, type ChatMessage, type FeedbackData } from "@/context/AppContext";

export function useSessions() {
  const { state } = useAppContext();
  return { data: state.sessions, isLoading: false };
}

export function useSession(id: string | undefined) {
  const { state } = useAppContext();
  const session = id ? state.sessions.find((s) => s.id === id) : undefined;
  return { data: session, isLoading: false, error: session === undefined && id ? new Error("Session not found") : null };
}

export function useCreateSessionHook() {
  const { state, dispatch } = useAppContext();
  const stateRef = useRef(state);
  stateRef.current = state;

  const mutateAsync = useCallback(
    async ({ data }: { data: { candidateId: string } }) => {
      const candidate = stateRef.current.candidates.find((c) => c.id === data.candidateId);
      if (!candidate) throw new Error("候補者が見つかりません");

      const now = new Date().toISOString();
      const session: Session = {
        id: crypto.randomUUID(),
        candidateId: data.candidateId,
        candidate,
        status: "active",
        messages: [],
        feedback: null,
        createdAt: now,
        completedAt: null,
      };
      dispatch({ type: "ADD_SESSION", payload: session });
      return session;
    },
    [dispatch],
  );

  return { mutateAsync, isPending: false };
}

export function useEndSessionHook() {
  const { dispatch } = useAppContext();

  const mutateAsync = useCallback(
    async ({ id }: { id: string }) => {
      dispatch({ type: "END_SESSION", payload: id });
    },
    [dispatch],
  );

  return { mutateAsync, isPending: false };
}

export function useSendMessageHook() {
  const { state, dispatch } = useAppContext();
  const stateRef = useRef(state);
  stateRef.current = state;
  const [isPending, setIsPending] = useState(false);

  const mutateAsync = useCallback(
    async ({ id, data }: { id: string; data: { content: string } }) => {
      const session = stateRef.current.sessions.find((s) => s.id === id);
      if (!session) throw new Error("セッションが見つかりません");

      const now = new Date().toISOString();
      const interviewerMsg: ChatMessage = {
        id: crypto.randomUUID(),
        sessionId: id,
        role: "interviewer",
        content: data.content,
        createdAt: now,
      };

      dispatch({ type: "ADD_MESSAGES", payload: { sessionId: id, messages: [interviewerMsg] } });
      setIsPending(true);

      try {
        const response = await sendChatMessage({
          candidate: {
            name: session.candidate.name,
            jobTitle: session.candidate.jobTitle,
            yearsOfExperience: session.candidate.yearsOfExperience,
            skills: session.candidate.skills,
            selfIntroduction: session.candidate.selfIntroduction,
            level: session.candidate.level as CandidateLevel,
            personalityType: session.candidate.personalityType as PersonalityType,
          },
          messages: session.messages.map((m) => ({
            role: m.role as MessageRole,
            content: m.content,
          })),
          newMessage: data.content,
        });

        const candidateMsg: ChatMessage = {
          id: crypto.randomUUID(),
          sessionId: id,
          role: "candidate",
          content: response.content,
          createdAt: new Date().toISOString(),
        };

        dispatch({ type: "ADD_MESSAGES", payload: { sessionId: id, messages: [candidateMsg] } });
      } finally {
        setIsPending(false);
      }
    },
    [dispatch],
  );

  return { mutateAsync, isPending };
}

export function useSessionFeedback(sessionId: string) {
  const { state, dispatch } = useAppContext();
  const session = state.sessions.find((s) => s.id === sessionId);
  const hasCachedFeedback = !!session?.feedback;
  const [isLoading, setIsLoading] = useState(!hasCachedFeedback && !!session);
  const fetchAttemptedRef = useRef(hasCachedFeedback);

  useEffect(() => {
    if (!session || fetchAttemptedRef.current) return;
    fetchAttemptedRef.current = true;
    setIsLoading(true);

    generateFeedback({
      candidate: {
        name: session.candidate.name,
        jobTitle: session.candidate.jobTitle,
        yearsOfExperience: session.candidate.yearsOfExperience,
        skills: session.candidate.skills,
        selfIntroduction: session.candidate.selfIntroduction,
        level: session.candidate.level as CandidateLevel,
        personalityType: session.candidate.personalityType as PersonalityType,
      },
      messages: session.messages.map((m) => ({
        role: m.role as MessageRole,
        content: m.content,
      })),
    })
      .then((data) => {
        dispatch({
          type: "SET_FEEDBACK",
          payload: { sessionId, feedback: data as FeedbackData },
        });
      })
      .catch((err) => {
        console.error("フィードバック生成エラー:", err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [sessionId]);

  return { data: session?.feedback ?? null, isLoading };
}
