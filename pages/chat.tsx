import { Container } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useEffect } from "react";
import ChatWindow from "../components/chat/ChatWindow";
import useLoggedInUser from "../hooks/useLoggedInUser";

const ChatPage = () => {
  const { isInitialized, user } = useLoggedInUser();
  const router = useRouter();

  useEffect(() => {
    if (!user && isInitialized) {
      router.replace("/");
    }
  }, [user, isInitialized, router]);

  if (!user && isInitialized) {
    return null;
  }

  return (
    <Container maxW="100%" maxH="100%" height="2xl">
      <ChatWindow />
    </Container>
  );
};

export default ChatPage;
