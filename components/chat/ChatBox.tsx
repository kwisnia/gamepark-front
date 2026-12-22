import {
  Avatar,
  Box,
  Flex,
  Input,
  Skeleton,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useCallback, useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useSpinDelay } from "spin-delay";
import { useWebSocket } from "../../contexts/WebSocketContext";
import useChatHistory from "../../hooks/useChatHistory";
import useLoggedInUser from "../../hooks/useLoggedInUser";
import type { ChatMessage } from "../../types/chat";
import type { BasicUserDetails } from "../../types/user";
import { uploadImage } from "../../utils/ImageUtils";
import Notification from "../common/Notification";
import Message from "./Message";

interface ChatBoxProps {
  user: BasicUserDetails;
}

const ChatBox = ({ user }: ChatBoxProps) => {
  const { socket, soundEnabled } = useWebSocket();
  const {
    messages,
    mutate,
    fetchNextPage,
    isLoading,
    isLoadingInitialData,
    isLoadingMore,
    isReachingEnd,
  } = useChatHistory(user.username);
  const { ref, inView } = useInView();
  const { user: loggedInUser } = useLoggedInUser();
  const toast = useToast();
  const shouldRenderSkeleton = useSpinDelay(isLoading);
  const messagesFlat = messages?.flat() ?? [];

  const messageNodes =
    messagesFlat.length > 0 ? (
      <>
        {messagesFlat.map((message) => (
          <Message
            key={message.id}
            message={message}
            loggedInUser={loggedInUser}
          />
        ))}
        <Box ref={ref} height={1} />
      </>
    ) : (
      <Stack>
        <Avatar src={user.avatar ?? ""} mx="auto" size="2xl" mt={2} mb={2} />
        <Text align="center">
          This is the beginning of your chat with {user.displayName}
        </Text>
      </Stack>
    );

  const appendMessageToCache = useCallback(
    (msg: ChatMessage) => {
      mutate(
        (pages) => {
          if (!pages || pages.length === 0) {
            return [[msg]];
          }
          if (pages.some((page) => page.some((m) => m.id === msg.id))) {
            return pages;
          }
          return [[msg, ...pages[0]], ...pages.slice(1)];
        },
        { revalidate: false }
      );
    },
    [mutate]
  );

  const socketMessageHandler = useCallback(
    (event: MessageEvent<string>) => {
      const chunks = String(event.data)
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      for (const chunk of chunks) {
        let data: {
          messageType?: string;
          sender?: BasicUserDetails;
          content?: string;
          message?: ChatMessage;
        };
        try {
          data = JSON.parse(chunk);
        } catch {
          continue;
        }

        if (data.messageType === "chatMessage") {
          if (data.sender?.id === user.id) {
            if (data.message) {
              appendMessageToCache(data.message);
            } else {
              mutate();
            }
          } else if (data.sender) {
            const sender = data.sender;
            const content = data.content ?? "";
            toast({
              render: () => (
                <Notification
                  title={`New message from ${sender.displayName}`}
                  message={content}
                  image={sender.avatar ?? ""}
                />
              ),
            });
            if (soundEnabled) {
              const audio = new Audio("/message-ding.mp3");
              audio.volume = 0.5;
              audio.play().catch(() => {});
            }
          }
        } else if (data.messageType === "successfulMessageSend") {
          if (
            data.message &&
            (data.message.receiverID === user.id ||
              data.message.senderID === user.id)
          ) {
            appendMessageToCache(data.message);
          }
        }
      }
    },
    [appendMessageToCache, mutate, toast, user.id, soundEnabled]
  );

  useEffect(() => {
    socket?.addEventListener("message", socketMessageHandler);
    return () => {
      socket?.removeEventListener("message", socketMessageHandler);
    };
  }, [socket, socketMessageHandler]);

  useEffect(() => {
    if (inView && !isLoadingInitialData && !isLoadingMore && !isReachingEnd) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, isLoadingInitialData, isLoadingMore, isReachingEnd]);

  const onPaste = async (event: React.ClipboardEvent<HTMLInputElement>) => {
    const items = event.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (!blob) {
            continue;
          }
          try {
            const url = await uploadImage(blob);
            socket?.send(
              JSON.stringify({
                messageType: "chatMessage",
                data: {
                  content: url,
                  receiver: user.id,
                },
              })
            );
          } catch (e) {
            const error = e as Error;
            console.error(error);
          }
        }
      }
    }
  };

  const onSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (e.currentTarget.value === "") {
        return;
      }
      socket?.send(
        JSON.stringify({
          messageType: "chatMessage",
          data: {
            content: e.currentTarget.value,
            receiver: user.id,
          },
        })
      );
      e.currentTarget.value = "";
    }
  };

  return (
    <Box height="100%">
      <Flex
        maxH="90%"
        minH="90%"
        direction="column-reverse"
        overflowY="scroll"
        p={3}
      >
        {shouldRenderSkeleton ? (
          <Stack spacing={3}>
            {[...Array(15)].map((_, i) => (
              <Skeleton
                key={`message-skeleton-${i}`}
                alignSelf={i % 2 === 0 ? "flex-start" : "flex-end"}
                width={200 + ((i * 37) % 100)}
                height={14}
              />
            ))}
          </Stack>
        ) : (
          messageNodes
        )}
      </Flex>
      <Input height="10%" onKeyDown={onSubmit} onPaste={onPaste} />
    </Box>
  );
};

export default ChatBox;
