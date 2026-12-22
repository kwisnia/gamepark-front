import { Box } from "@chakra-ui/react";
import { useMemo } from "react";
import { sanitizeRichHtml } from "../../utils/SanitizeHtml";

interface OutputEditorProps {
  content: string;
}

const OutputEditor = ({ content }: OutputEditorProps) => {
  const sanitizedContent = useMemo(
    () => sanitizeRichHtml(content),
    [content]
  );

  return (
    <Box bg="gray.700" rounded="lg" minH="30" p={5}>
      <Box flex="1 1 auto" overflowX="hidden" overflowY="auto">
        <Box
          className="ProseMirror"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />
      </Box>
    </Box>
  );
};

export default OutputEditor;
