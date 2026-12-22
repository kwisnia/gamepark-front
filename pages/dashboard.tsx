import { Box, Container, Heading, Stack, Text } from "@chakra-ui/react";
import type { NextPage } from "next";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useSpinDelay } from "spin-delay";
import ErrorState from "../components/common/ErrorState";
import ActivitySkeleton from "../components/dashboard/ActivitySkeleton";
import DiscussionActivity from "../components/dashboard/DiscussionActivity";
import PostActivity from "../components/dashboard/PostActivity";
import ReviewActivity from "../components/dashboard/ReviewActivity";
import useFollowedActivities from "../hooks/useFollowedActivities";
import useLoggedInUser from "../hooks/useLoggedInUser";
import { ActivityType } from "../types/dashboard";

const DashboardPage: NextPage = () => {
  const { isInitialized, user } = useLoggedInUser();
  const router = useRouter();

  useEffect(() => {
    if (!user && isInitialized) {
      router.replace("/");
    }
  }, [user, isInitialized, router]);
  const {
    activities,
    mutate,
    fetchNextPage,
    isLoadingInitialData,
    isLoadingMore,
    isEmpty,
    isReachingEnd,
    error,
  } = useFollowedActivities(user?.username);
  const { ref, inView } = useInView();
  const shouldDisplaySkeleton =
    useSpinDelay(isLoadingInitialData) || isLoadingMore;

  useEffect(() => {
    if (inView && !isLoadingInitialData && !isLoadingMore && !isReachingEnd) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, isLoadingInitialData, isLoadingMore, isReachingEnd]);

  if (!user && isInitialized) {
    return null;
  }

  return (
    <Container maxW="container.xl">
      <Head>
        <title>Dashboard - GamePark</title>
      </Head>
      <Stack spacing={5}>
        <Heading size="3xl">Hello, {user?.displayName}</Heading>
        <Heading>Latest updates from people you follow</Heading>
        <Stack spacing={7}>
          {activities.map((activity) => {
            switch (activity.type) {
              case ActivityType.NewReview:
                return (
                  <ReviewActivity
                    key={`review-${activity.data.review.id}`}
                    activity={activity}
                    mutate={mutate}
                  />
                );
              case ActivityType.NewDiscussion:
                return (
                  <DiscussionActivity
                    key={`discussion-${activity.data.discussion.id}`}
                    activity={activity}
                    mutate={mutate}
                  />
                );
              case ActivityType.NewPost:
                return (
                  <PostActivity
                    key={`post-${activity.data.post.id}`}
                    activity={activity}
                    mutate={mutate}
                  />
                );
              default:
                return null;
            }
          })}
          {shouldDisplaySkeleton ? (
            <>
              <ActivitySkeleton type={ActivityType.NewDiscussion} />
              <ActivitySkeleton type={ActivityType.NewPost} />
              <ActivitySkeleton type={ActivityType.NewReview} />
            </>
          ) : null}
          <Box h={1} ref={ref} />
        </Stack>
        {isEmpty && !isLoadingInitialData ? (
          <Box>
            <Text fontSize="2xl" textAlign="center" fontWeight="bold">
              Your dashboard is empty 😥 Follow more people to make it livier!
            </Text>
            <Image
              height={300}
              width={300}
              src="/Detective_Pikachu.webp"
              alt="Detective Pikachu"
              className="mx-auto"
            />
          </Box>
        ) : null}
        {error ? <ErrorState /> : null}
      </Stack>
    </Container>
  );
};

export default DashboardPage;
