import { useCallback } from "react";
import useSWRInfinite from "swr/infinite";
import { ChatMessage } from "../types/chat";

const useChatHistory = (username: string, pageSize: number = 50) => {
  const getKey = useCallback(
    (pageIndex: number, previousPageData: ChatMessage[] | undefined) => {
      if (!Boolean(username)) {
        return null;
      }
      if (previousPageData && !previousPageData.length) return null;
      return `/chat/${username}?page=${pageIndex + 1}&pageSize=${pageSize}`;
    },
    [username, pageSize]
  );

  const { data, size, setSize, mutate, error } = useSWRInfinite<ChatMessage[]>(
    getKey,
    {
      revalidateFirstPage: false,
    }
  );

  const fetchNextPage = useCallback(() => {
    setSize((prev) => prev + 1);
  }, [setSize]);

  const isLoadingInitialData = Boolean(username) && !data && !error;
  const isEmpty = data?.[0]?.length === 0;
  const isReachingEnd =
    isEmpty || (data && data[data.length - 1]?.length < pageSize);
  const isLoadingMore =
    size > 0 && data && typeof data[size - 1] === "undefined" && !isReachingEnd;

  return {
    messages: data,
    fetchNextPage,
    mutate,
    isLoading: isLoadingInitialData,
    isLoadingInitialData,
    isLoadingMore,
    isEmpty,
    isReachingEnd,
  };
};

export default useChatHistory;
