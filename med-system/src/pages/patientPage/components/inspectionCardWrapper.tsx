import Box from "@mui/material/Box";
import { useMemo, useState } from "react";

import type { inspectionInfo } from "../../../api/getPatientInspectionsListRequest";
import { InspectionCard } from "./inspectionCard";

type InspectionCardWrapperProps = {
  inspection: inspectionInfo;
  allInspection: inspectionInfo[];
  level?: number;
};

const levelConfig = {
  width: ["100%", "95%", "90%", "100%"] as const,
};

export const InspectionCardWrapper = ({
  inspection,
  allInspection,
  level = 0,
}: InspectionCardWrapperProps) => {
  const [isChildrenVisible, setIsChildrenVisible] = useState(false);

  const nextInspection = useMemo(() => {
    return (
      allInspection.find((item) => item.previousId === inspection.id) ?? null
    );
  }, [allInspection, inspection.id]);

  const hasNext = Boolean(nextInspection);
  const visualLevel = Math.min(level, levelConfig.width.length - 1);

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ width: levelConfig.width[visualLevel], ml: "auto" }}>
        <InspectionCard
          inspection={inspection}
          grouped
          hasNext={hasNext}
          isExpanded={isChildrenVisible}
          onToggle={() => setIsChildrenVisible(!isChildrenVisible)}
        />
      </Box>
      {isChildrenVisible && hasNext && nextInspection && (
        <Box
          sx={{
            position: "relative",
            width: levelConfig.width[visualLevel],
            mt: 1,
            ml: "auto",
          }}
        >
          {visualLevel < levelConfig.width.length - 2 && (
            <Box
              sx={{
                position: "relative",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "2px",
                  height: "28px",
                  backgroundColor: "var(--secondary-color)",
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  top: 28,
                  left: 0,
                  width: "22px",
                  height: "2px",
                  backgroundColor: "var(--secondary-color)",
                }}
              />
            </Box>
          )}
          <InspectionCardWrapper
            inspection={nextInspection}
            allInspection={allInspection}
            level={level + 1}
          ></InspectionCardWrapper>
        </Box>
      )}
    </Box>
  );
};
