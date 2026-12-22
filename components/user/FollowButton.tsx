import { Button, useToast } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { followUser, unfollowUser } from "../../api/UserApi";
import useLoggedInUser from "../../hooks/useLoggedInUser";

interface FollowButtonProps {
  username: string;
  initialIsFollowed?: boolean;
}

const FollowButton = ({ username, initialIsFollowed }: FollowButtonProps) => {
  const { user: loggedInUser, loggedOut } = useLoggedInUser();
  const shouldFetch =
    Boolean(loggedInUser) && !loggedOut && initialIsFollowed === undefined;
  const { data: fetchedFollowStatus, mutate } = useSWR<boolean>(
    shouldFetch ? `/follow/${username}` : null
  );
  const [localFollowStatus, setLocalFollowStatus] = useState<
    boolean | undefined
  >(initialIsFollowed);
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setLocalFollowStatus(initialIsFollowed);
  }, [initialIsFollowed]);

  if (!loggedInUser || loggedOut || loggedInUser.username === username) {
    return null;
  }

  const followStatus =
    initialIsFollowed !== undefined ? localFollowStatus : fetchedFollowStatus;

  const handleFollow = async () => {
    try {
      setIsLoading(true);
      await followUser(username);
      if (initialIsFollowed !== undefined) {
        setLocalFollowStatus(true);
      } else {
        mutate(true, { revalidate: false });
      }
    } catch (e) {
      const error = e as Error;
      toast({
        title: "Error",
        description: error.message,
        status: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnfollow = async () => {
    try {
      setIsLoading(true);
      await unfollowUser(username);
      if (initialIsFollowed !== undefined) {
        setLocalFollowStatus(false);
      } else {
        mutate(false, { revalidate: false });
      }
    } catch (e) {
      const error = e as Error;
      toast({
        title: "Error",
        description: error.message,
        status: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return followStatus === undefined ? null : followStatus ? (
    <Button
      colorScheme="red"
      size="sm"
      onClick={handleUnfollow}
      isLoading={isLoading}
    >
      Stop following
    </Button>
  ) : (
    <Button
      colorScheme="blue"
      size="sm"
      onClick={handleFollow}
      isLoading={isLoading}
    >
      Follow
    </Button>
  );
};

export default FollowButton;
