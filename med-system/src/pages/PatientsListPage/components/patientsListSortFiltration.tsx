import {
  Box,
  Button,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { FormControlLabel } from "@mui/material";
import { useEffect, useState } from "react";

export type PatientsListSortFiltrationProps = {
  pageSize: number;
  sorting?:
    | "NameAsc"
    | "NameDesc"
    | "CreateAsc"
    | "CreateDesc"
    | "InspectionAsc"
    | "InspectionDesc";
  name?: string;
  conclusionsFromURL: ("Disease" | "Recovery" | "Death")[];
  scheduledVisits: boolean;
  onlyMine: boolean;
  updateSearchParams: (params: {
    page?: number;
    size?: number;
    sorting?:
      | "NameAsc"
      | "NameDesc"
      | "CreateAsc"
      | "CreateDesc"
      | "InspectionAsc"
      | "InspectionDesc";
    name?: string;
    conclusions?: ("Disease" | "Recovery" | "Death")[];
    scheduledVisits?: boolean;
    onlyMine?: boolean;
  }) => void;
};

export const PatientsListSortFiltration = ({
  pageSize,
  sorting,
  name,
  conclusionsFromURL,
  scheduledVisits,
  onlyMine,
  updateSearchParams,
}: PatientsListSortFiltrationProps) => {
  const [pageSizeInput, setPageSizeInput] = useState(pageSize);
  useEffect(() => {
    setPageSizeInput(pageSize);
  }, [pageSize]);

  const [sortingInput, setSortingInput] = useState<
    | "NameAsc"
    | "NameDesc"
    | "CreateAsc"
    | "CreateDesc"
    | "InspectionAsc"
    | "InspectionDesc"
    | ""
  >(sorting ?? "");
  useEffect(() => {
    setSortingInput(sorting ?? "");
  }, [sorting]);

  const [nameInput, setNameInput] = useState(name ?? "");
  useEffect(() => {
    setNameInput(name ?? "");
  }, [name]);

  const [conclusionsInput, setConclusionsInput] =
    useState<("Disease" | "Recovery" | "Death")[]>(conclusionsFromURL);

  const [scheduledVisitsInput, setScheduledVisitsInput] =
    useState(scheduledVisits);
  useEffect(() => {
    setScheduledVisitsInput(scheduledVisits);
  }, [scheduledVisits]);

  const [onlyMineInput, setOnlyMineInput] = useState(onlyMine);
  useEffect(() => {
    setOnlyMineInput(onlyMine);
  }, [onlyMine]);

  useEffect(() => {
    setConclusionsInput((prev) => {
      if (prev.join(",") === conclusionsFromURL.join(","))
        return conclusionsFromURL;
      return prev;
    });
  }, [conclusionsFromURL]);

  return (
    <Box sx={{ backgroundColor: "var(--background-color)", padding: "16px" }}>
      <Typography sx={{ fontWeight: "bold", fontSize: 20 }}>
        Фильтры и сортировка
      </Typography>
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mt: 2,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ color: "var(--secondary-color)" }}>Имя</Typography>
          <TextField
            fullWidth
            placeholder="Иванов Иван Иванович"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          ></TextField>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ color: "var(--secondary-color)" }}>
            Имеющиеся заключения
          </Typography>
          <TextField
            fullWidth
            select
            SelectProps={{ multiple: true }}
            value={conclusionsInput}
            onChange={(e) =>
              setConclusionsInput(
                e.target.value as unknown as (
                  | "Disease"
                  | "Recovery"
                  | "Death"
                )[],
              )
            }
            placeholder="Выберите заключения"
          >
            <MenuItem value="Disease">Болезнь</MenuItem>
            <MenuItem value="Recovery">Выздоровление</MenuItem>
            <MenuItem value="Death">Смерть</MenuItem>
          </TextField>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          mt: 2,
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={scheduledVisitsInput}
              onChange={(e) => setScheduledVisitsInput(e.target.checked)}
            />
          }
          label="Есть запланированные визиты"
        />
        <FormControlLabel
          control={
            <Switch
              checked={onlyMineInput}
              onChange={(e) => setOnlyMineInput(e.target.checked)}
            />
          }
          label="Мои пациенты"
        />
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ color: "var(--secondary-color)" }}>
            Сортировка пациентов
          </Typography>
          <TextField
            fullWidth
            select
            value={sortingInput}
            onChange={(e) =>
              setSortingInput(
                e.target.value as
                  | "NameAsc"
                  | "NameDesc"
                  | "CreateAsc"
                  | "CreateDesc"
                  | "InspectionAsc"
                  | "InspectionDesc",
              )
            }
          >
            <MenuItem value="">Без сортировки</MenuItem>
            <MenuItem value="NameAsc">По имени (А-Я)</MenuItem>
            <MenuItem value="NameDesc">По имени (Я-А)</MenuItem>
            <MenuItem value="CreateAsc">
              По дате создания (сначала новые)
            </MenuItem>
            <MenuItem value="CreateDesc">
              По дате создания (сначала старые)
            </MenuItem>
            <MenuItem value="InspectionAsc">
              По дате осмотра (сначала новые)
            </MenuItem>
            <MenuItem value="InspectionDesc">
              По дате осмотра (сначала старые)
            </MenuItem>
          </TextField>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography sx={{ color: "var(--secondary-color)" }}>
            Число пациентов на странице
          </Typography>
          <TextField
            fullWidth
            select
            value={pageSizeInput}
            onChange={(e) => {
              setPageSizeInput(Number(e.target.value));
            }}
          >
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={30}>30</MenuItem>
          </TextField>
        </Box>
        <Button
          sx={{
            textTransform: "none",
            backgroundColor: "var(--primary-color)",
            color: "var(--text-color)",
          }}
          onClick={() => {
            updateSearchParams({
              page: 1,
              size: pageSizeInput,
              sorting: sortingInput || undefined,
              name: nameInput.trim() || undefined,
              conclusions: conclusionsInput.length
                ? conclusionsInput
                : undefined,
              scheduledVisits: scheduledVisitsInput,
              onlyMine: onlyMineInput,
            });
          }}
        >
          Поиск
        </Button>
      </Box>
    </Box>
  );
};
