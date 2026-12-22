import { useBoolean, useToast } from "@chakra-ui/react";
import { useRouter } from "next/router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import invariant from "tiny-invariant";
import Notification from "../components/common/Notification";
import { API_URL, axiosClient } from "../constants";
import useLoggedInUser from "../hooks/useLoggedInUser";
import {
  isChatMessage,
  isNewAchievement,
  SocketMessage,
} from "../types/socket";

interface Props {
  children: React.ReactNode;
}

interface SocketContext {
  socket: WebSocket | null;
  soundEnabled: boolean;
  toggleSound: () => void;
}

export const WebSocketContext = createContext<SocketContext | undefined>(
  undefined
);

const INITIAL_RETRY_MS = 1000;
const MAX_RETRY_MS = 30000;

export const WebSocketProvider = ({ children }: Props) => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const toast = useToast();
  const { user } = useLoggedInUser();
  const userId = user?.id;
  const router = useRouter();
  const [soundEnabled, setSoundEnabled] = useBoolean(true);
  const reconnectAttemptRef = useRef(0);

  const socketMessageHandler = useCallback(
    (event: MessageEvent<string>) => {
      const chunks = String(event.data)
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      for (const chunk of chunks) {
        let data: SocketMessage;
        try {
          data = JSON.parse(chunk) as SocketMessage;
        } catch {
          continue;
        }

        if (isChatMessage(data) && router.pathname !== "/chat") {
          toast({
            render: () => (
              <Notification
                title={`New message from ${data.sender.displayName}`}
                message={data.content}
                image={data.sender.avatar ?? ""}
              />
            ),
          });
          if (soundEnabled) {
            const audio = new Audio("/message-ding.mp3");
            audio.volume = 0.2;
            audio.play().catch(() => {});
          }
        } else if (isNewAchievement(data)) {
          toast({
            render: () => (
              <Notification
                title={`New achievement unlocked!`}
                message={`${data.title} +${data.score} points`}
                image={data.badge}
              />
            ),
          });
          if (soundEnabled) {
            const audio = new Audio("/new-achievement-ding.mp3");
            audio.volume = 0.2;
            audio.play().catch(() => {});
          }
        }
      }
    },
    [router.pathname, toast, soundEnabled]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !userId) {
      setSocket(null);
      return;
    }

    let cancelled = false;
    let activeSocket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = () => {
      if (cancelled || reconnectTimer) {
        return;
      }
      const delay = Math.min(
        INITIAL_RETRY_MS * 2 ** reconnectAttemptRef.current,
        MAX_RETRY_MS
      );
      reconnectAttemptRef.current += 1;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void connect();
      }, delay);
    };

    const connect = async () => {
      if (cancelled) {
        return;
      }
      try {
        const res = await axiosClient.post<{ ticket: string }>("/ws/ticket");
        const ticket = res.data?.ticket;
        if (cancelled || !ticket) {
          return;
        }
        const ws = new WebSocket(
          `ws${
            process.env.NODE_ENV === "production" ? "s" : ""
          }://${API_URL}/ws?ticket=${encodeURIComponent(ticket)}`
        );
        activeSocket = ws;

        ws.addEventListener("open", () => {
          reconnectAttemptRef.current = 0;
        });

        ws.addEventListener("close", () => {
          if (activeSocket === ws) {
            activeSocket = null;
            setSocket((prev) => (prev === ws ? null : prev));
          }
          scheduleReconnect();
        });

        ws.addEventListener("error", () => {
          if (!toast.isActive("ws-error")) {
            toast({
              id: "ws-error",
              title: "Error",
              description:
                "An error occurred while establishing connection to the server",
              status: "error",
              duration: 5000,
              isClosable: true,
            });
          }
        });

        setSocket(ws);
      } catch {
        scheduleReconnect();
      }
    };

    reconnectAttemptRef.current = 0;
    void connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (activeSocket) {
        activeSocket.close();
        activeSocket = null;
      }
      setSocket(null);
    };
  }, [toast, userId]);

  useEffect(() => {
    socket?.addEventListener("message", socketMessageHandler);

    return () => {
      socket?.removeEventListener("message", socketMessageHandler);
    };
  }, [socket, socketMessageHandler]);

  const contextValue = useMemo(
    () => ({
      socket,
      soundEnabled,
      toggleSound: setSoundEnabled.toggle,
    }),
    [socket, soundEnabled, setSoundEnabled.toggle]
  );

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  invariant(
    context !== undefined,
    "useWebSocket must be used within WebSocketProvider"
  );
  return context;
};
