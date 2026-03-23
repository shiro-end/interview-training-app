import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";
import { setActiveLLMSettings, type LLMSettings } from "@/lib/llm-settings";
import type { FeedbackResult } from "@workspace/api-client-react";

export type ExperienceLevel = "junior" | "mid" | "senior";
export type PersonalityType = "confident" | "nervous" | "defensive" | "talkative" | "reserved";

export type Candidate = {
  id: string;
  name: string;
  jobTitle: string;
  experienceLevel: ExperienceLevel;
  personalityType: PersonalityType;
  skills: string[];
  experience: string;
  background: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  sessionId: string;
  role: "interviewer" | "candidate";
  content: string;
  createdAt: string;
};

export type { FeedbackResult as FeedbackData };

export type Session = {
  id: string;
  candidateId: string;
  candidate: Candidate;
  status: "active" | "completed";
  messages: ChatMessage[];
  feedback: FeedbackResult | null;
  createdAt: string;
  completedAt: string | null;
};

type AppState = {
  candidates: Candidate[];
  sessions: Session[];
  llmSettings: LLMSettings | null;
};

type Action =
  | { type: "ADD_CANDIDATE"; payload: Candidate }
  | { type: "UPDATE_CANDIDATE"; payload: Candidate }
  | { type: "DELETE_CANDIDATE"; payload: string }
  | { type: "ADD_SESSION"; payload: Session }
  | { type: "DELETE_SESSION"; payload: string }
  | { type: "ADD_MESSAGES"; payload: { sessionId: string; messages: ChatMessage[] } }
  | { type: "END_SESSION"; payload: string }
  | { type: "SET_FEEDBACK"; payload: { sessionId: string; feedback: FeedbackResult } }
  | { type: "SET_LLM_SETTINGS"; payload: LLMSettings | null };

const initialState: AppState = {
  candidates: [],
  sessions: [],
  llmSettings: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_CANDIDATE":
      return { ...state, candidates: [...state.candidates, action.payload] };
    case "UPDATE_CANDIDATE":
      return {
        ...state,
        candidates: state.candidates.map((c) =>
          c.id === action.payload.id ? action.payload : c,
        ),
        sessions: state.sessions.map((s) =>
          s.candidateId === action.payload.id
            ? { ...s, candidate: action.payload }
            : s,
        ),
      };
    case "DELETE_CANDIDATE":
      return {
        ...state,
        candidates: state.candidates.filter((c) => c.id !== action.payload),
        sessions: state.sessions.filter((s) => s.candidateId !== action.payload),
      };
    case "ADD_SESSION":
      return { ...state, sessions: [...state.sessions, action.payload] };
    case "DELETE_SESSION":
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.payload),
      };
    case "ADD_MESSAGES":
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.payload.sessionId
            ? { ...s, messages: [...s.messages, ...action.payload.messages] }
            : s,
        ),
      };
    case "END_SESSION":
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.payload
            ? { ...s, status: "completed", completedAt: new Date().toISOString() }
            : s,
        ),
      };
    case "SET_FEEDBACK":
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.payload.sessionId
            ? { ...s, feedback: action.payload.feedback }
            : s,
        ),
      };
    case "SET_LLM_SETTINGS":
      return { ...state, llmSettings: action.payload };
    default:
      return state;
  }
}

type AppContextValue = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    setActiveLLMSettings(state.llmSettings);
  }, [state.llmSettings]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppContextProvider");
  return ctx;
}

export type { LLMSettings };
