import { Box, Progress } from "@chakra-ui/react";

interface NavigationProgressBarProps {
  value: number;
}

const NavigationProgressBar = ({ value }: NavigationProgressBarProps) => {
  return (
    <Box position="absolute" top={0} left={0} right={0}>
      <Progress value={value} size="xs" width="100%" />
    </Box>
  );
};

export default NavigationProgressBar;
