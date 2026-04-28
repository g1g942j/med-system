import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import SearchIcon from "@mui/icons-material/Search";
import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import type { inspectionInfo } from "../../../api/getPatientInspectionsListRequest";

type ConsultationCardProps = {
  consultation: inspectionInfo;
  grouped: boolean;
  hasNext: boolean;
  isExpanded: boolean;
  onToggle: () => void;
};

export const ConsultationCard = ({
  consultation,
  grouped,
  hasNext = false,
  isExpanded = false,
  onToggle,
}: ConsultationCardProps) => {
  const navigate = useNavigate();

  return (
    <Box
      key={consultation.id}
      sx={{
        padding: "16px",
        backgroundColor:
          consultation.conclusion === "Death"
            ? "var(--death-patient-background-color)"
            : "var(--background-color)",
        borderRadius: "8px",
        cursor: "pointer",
        "&:hover": {
          boxShadow: "0 2px 8px var(--primary-color)",
          transition: "box-shadow 0.2s ease-in-out",
        },
      }}
      onClick={() => navigate(`/inspection/${consultation.id}`)}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        mb={1}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          {grouped && hasNext && (
            <IconButton
              onClick={onToggle}
              sx={{
                backgroundColor: "var(--primary-color)",
                color: "var(--text-color)",
                borderRadius: "8px",
                width: 24,
                height: 24,
              }}
            >
              {isExpanded ? <RemoveIcon /> : <AddIcon />}
            </IconButton>
          )}
          <Typography
            sx={{
              color: "var(--text-color)",
              backgroundColor: "var(--important-text-background-color)",
              borderRadius: "4px",
              padding: "2px 6px",
              fontSize: 12,
              mb: 1,
            }}
          >
            {dayjs(consultation.date).format("DD.MM.YYYY")}
          </Typography>
          <Typography
            sx={{
              color: "var(--alternative-text-color)",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Амбулаторный осмотр
          </Typography>
        </Stack>

        <Button
          size="small"
          sx={{
            textTransform: "none",
            color: "var(--primary-color)",
            fontSize: 12,
          }}
          startIcon={<SearchIcon />}
          onClick={() => {
            navigate(`/inspection/${consultation.id}`);
          }}
        >
          Детали осмотра
        </Button>
      </Stack>
      <Typography sx={{ mb: 1, fontSize: 12 }}>
        Заключение:{" "}
        {consultation.conclusion === "Death"
          ? "Смерть"
          : consultation.conclusion === "Disease"
            ? "Болезнь"
            : "Выздоровление"}
      </Typography>
      <Stack direction="row" spacing={1}>
        <Typography sx={{ fontSize: 12, whiteSpace: "nowrap" }}>
          Основной диагноз:
        </Typography>
        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
          {consultation.diagnosis.name} ({consultation.diagnosis.code})
        </Typography>
      </Stack>
      <Typography
        sx={{
          mb: 1,
          mt: 2,
          color: "var(--secondary-color)",
          fontSize: 12,
        }}
      >
        Медицинский работник: {consultation.doctor}
      </Typography>
    </Box>
  );
};
