import axios, { AxiosError } from "axios";

const BASE = '/api/kingslanding';

export type Mode = "general" | "coding" | "research";
export type ChatMessage = { role: "user" | "ai"; 
                          text: string 
                        };
export type SessionSummary = { session_id: string; mode: Mode; label: string };
export type CommandDecision = "approve" | "deny";
export type PendingCommand = { id: string; command: string };
export type CommandResult = {
  command: string | null;
  exit_code: number | null;
  output: string;
  rejected: boolean;
  timed_out: boolean;
  truncated: boolean;
};
export type ChatResponse = {
  message: string;
  pending_command: PendingCommand | null;
  command_result: CommandResult | null;
};

const getRequestConfig = (params?: Record<string, string | number | boolean>) => ({
  params,
  headers: {},
});


export const fetchAIResponse = async (prompt: string, mode: Mode, sessionId: string = "kingslanding_local"): Promise<ChatResponse> => {
  try {
    const config = getRequestConfig({ session_id: sessionId });
    const response = await axios.post<ChatResponse>(`${BASE}/api/agent/chat`, { "question":prompt, mode }, config);
    return response.data
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
      console.error("fetchAIResponse error:", err.response?.data?.error);
    }
    throw err;
  }
};


export const approveCommand = async (commandId: string, decision: CommandDecision, mode: Mode, sessionId: string): Promise<ChatResponse> => {
  try {
    const config = getRequestConfig({ session_id: sessionId });
    const response = await axios.post<ChatResponse>(`${BASE}/api/agent/chat/approve`, { id: commandId, decision, mode }, config);
    return response.data
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
      throw new Error(err.response?.data?.detail || err.message)
    }
    throw err;
  }
};


export const getAIHistory = async (sessionId: string = "kingslanding_local", mode: Mode): Promise<ChatMessage[]> => {
  try {
    const config = getRequestConfig({ session_id: sessionId, mode });
    const res = await axios.get(`${BASE}/api/agent/chat-history`, config);
    return res.data;
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
      console.error("getAIHistory error:", err.response?.data?.error);
    }
    throw err;
  }
};


export const startNewChat = async (sessionId: string = "kingslanding_local", mode: Mode): Promise<void> => {
  try {
    const config = getRequestConfig({ session_id: sessionId, mode });
    await axios.delete(`${BASE}/api/agent/history`, config);
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
      console.error("startNewChat error:", err.response?.data);
    }
    throw err;
  }
};


export const getSessions = async (): Promise<SessionSummary[]> => {
  try {
    const config = getRequestConfig();
    const res = await axios.get(`${BASE}/api/agent/summary`, config);
    return res.data;
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
       const message = err.response?.data?.error || err.message || "Server error"

       throw new Error(message)
    }

    throw err; 
  }
};


export const uploadFile = async (file: File, sessionId: string= "kingslanding_local"): Promise<string> => {
  try {
    const formData = new FormData()
    formData.append("file", file)
    const config = getRequestConfig({ session_id: sessionId})
    const response = await axios.post(`${BASE}/files/upload`, formData, {
      ...config,
      headers: { ...config.headers, "Content-Type": "multipart/form-data" },
    })
    return response.data.message ?? "File uploaded"
  } catch (err: unknown) {
    if (err instanceof AxiosError) {
      throw new Error(err.response?.data?.detail)
    }
    throw err // throw non axios errors
  }
}
