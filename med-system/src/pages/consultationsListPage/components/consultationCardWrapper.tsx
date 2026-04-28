import Box from "@mui/material/Box";
import { useMemo, useState } from "react";

import type { inspectionInfo } from "../../../api/getPatientInspectionsListRequest";
import { ConsultationCard } from "./consultationCard";

type ConsultationCardWrapperProps = {
  consultation: inspectionInfo;
  allConsultations: inspectionInfo[];
  level?: number;
};

const levelConfig = {
  width: ["100%", "95%", "90%", "100%"] as const,
};

export const ConsultationCardWrapper = ({
  consultation,
  allConsultations,
  level = 0,
}: ConsultationCardWrapperProps) => {
  const [isChildrenVisible, setIsChildrenVisible] = useState(false);

  const nextConsultation = useMemo(() => {
    return (
      allConsultations.find((item) => item.previousId === consultation.id) ??
      null
    );
  }, [allConsultations, consultation.id]);

  const hasNext = Boolean(nextConsultation);
  const visualLevel = Math.min(level, levelConfig.width.length - 1);

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ width: levelConfig.width[visualLevel], ml: "auto" }}>
        <ConsultationCard
          consultation={consultation}
          grouped
          hasNext={hasNext}
          isExpanded={isChildrenVisible}
          onToggle={() => setIsChildrenVisible(!isChildrenVisible)}
        />
      </Box>
      {isChildrenVisible && hasNext && nextConsultation && (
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
          <ConsultationCardWrapper
            consultation={nextConsultation}
            allConsultations={allConsultations}
            level={level + 1}
          ></ConsultationCardWrapper>
        </Box>
      )}
    </Box>
  );
};
