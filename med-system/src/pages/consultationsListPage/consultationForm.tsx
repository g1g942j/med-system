{
  /* Подумать над рефакторингом, мб сделать папку глобальных компонентов, не перерастёт ли в огромную вещь*/
}

import {
  Box,
  Button,
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getConsultationsListRequest } from "../../api/getConsultationsListRequest";
import { getICD10ListRootsRequest } from "../../api/getICD10RootsListRequest";
import { ConsultationCard } from "./components/consultationCard";
import { ConsultationCardWrapper } from "./components/consultationCardWrapper";
import { ConsultationsListPagination } from "./components/consultationsListPagination";

export const ConsultationForm = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("size") || "5");
  const appliedGroupMode = searchParams.get("grouped") === "true";

  const [pageSizeInput, setPageSizeInput] = useState(pageSize);

  useEffect(() => {
    setPageSizeInput(pageSize);
  }, [pageSize]);

  const { data: ICD10Info, isLoading: isICDLoading } = useQuery({
    queryKey: ["ICD10List"],
    queryFn: getICD10ListRootsRequest,
  });

  const icd10FromUrl = searchParams.getAll("icdRoots");
  const groupModeFromUrl = searchParams.get("grouped") === "true";

  const [ICD10, setICD10] = useState<string[]>(icd10FromUrl);

  const [groupMode, setGroupMode] = useState(
    groupModeFromUrl ? "grouped" : "all",
  );

  useEffect(() => {
    setICD10(searchParams.getAll("icdRoots"));
  }, [searchParams]);

  useEffect(() => {
    setGroupMode(searchParams.get("grouped") === "true" ? "grouped" : "all");
  }, [searchParams]);

  const {
    data: consultationInfo,
    isLoading: isConsultationLoading,
    isError: isConsultationError,
  } = useQuery({
    queryKey: ["consultations", page, pageSize, icd10FromUrl, groupModeFromUrl],
    queryFn: () =>
      getConsultationsListRequest({
        page: String(page),
        size: String(pageSize),
        icdRoots: icd10FromUrl.length > 0 ? icd10FromUrl : undefined,
        grouped: groupModeFromUrl,
      }),
  });

  const totalSize =
    (consultationInfo?.pagination.count ?? 1) *
    (consultationInfo?.pagination.size ?? 1);

  const { data: allConsultationInfo, isLoading: isAllConsultationLoading } =
    useQuery({
      queryKey: ["consultations", icd10FromUrl],
      queryFn: () =>
        getConsultationsListRequest({
          page: "1",
          size: String(totalSize),
          icdRoots: icd10FromUrl.length > 0 ? icd10FromUrl : undefined,
          grouped: false,
        }),
      enabled: !!consultationInfo && groupModeFromUrl,
    });

  const totalPages = consultationInfo?.pagination.count ?? 1;

  const updateSearchParams = (params: {
    page?: number;
    size?: number;
    icdRoots?: string[];
    grouped?: boolean;
  }) => {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("page", params.page?.toString() || "1");
    newParams.set("size", params.size?.toString() || "5");

    newParams.delete("icdRoots");
    if (params.icdRoots?.length) {
      params.icdRoots.forEach((icdRoot) =>
        newParams.append("icdRoots", icdRoot),
      );
    }

    if (params.grouped) {
      newParams.set("grouped", "true");
    } else {
      newParams.delete("grouped");
    }

    setSearchParams(newParams);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - var(--navbar-height))",
        margin: "0 auto",
      }}
    >
      <Box sx={{ width: "78%" }}>
        <Stack
          direction="row"
          spacing={2}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2 }}
        >
          <Typography sx={{ fontWeight: "bold", fontSize: 26 }}>
            Консультации
          </Typography>
        </Stack>
        <Box
          sx={{
            backgroundColor: "var(--background-color)",
            p: 2,
            mt: 2,
            borderRadius: "8px",
          }}
        >
          <Stack direction={{ xs: "column", md: "row" }}>
            <Box sx={{ width: "75%" }}>
              <Typography sx={{ color: "var(--secondary-color)" }}>
                МКБ-10
              </Typography>
              <TextField
                disabled={isICDLoading}
                select
                SelectProps={{ multiple: true }}
                sx={{ width: "100%" }}
                value={ICD10}
                onChange={(e) =>
                  setICD10(e.target.value as unknown as string[])
                }
              >
                {ICD10Info?.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.code} - {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            <Box sx={{ ml: 6, pt: 3, width: "100%" }}>
              <RadioGroup
                row
                defaultValue="all"
                value={groupMode}
                onChange={(e) => setGroupMode(e.target.value)}
              >
                <FormControlLabel
                  value="grouped"
                  control={<Radio />}
                  label="Сгруппировать по повторным"
                />
                <FormControlLabel
                  value="all"
                  control={<Radio />}
                  label="Показать все"
                />
              </RadioGroup>
            </Box>
          </Stack>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 3,
            }}
          >
            <Box>
              <Typography sx={{ color: "var(--secondary-color)" }}>
                Число осмотров на странице
              </Typography>
              <TextField
                select
                value={pageSizeInput}
                onChange={(e) => setPageSizeInput(Number(e.target.value))}
                sx={{ width: "100%" }}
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
              onClick={() =>
                updateSearchParams({
                  page: 1,
                  size: pageSizeInput,
                  icdRoots: ICD10,
                  grouped: groupMode === "grouped",
                })
              }
            >
              Поиск
            </Button>
          </Box>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "1fr 1fr",
            },
            gap: 2,
            mt: 2,
          }}
        >
          {isConsultationLoading ||
          (isAllConsultationLoading && appliedGroupMode === true) ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "200px",
              }}
            >
              <CircularProgress />
            </Box>
          ) : isConsultationError ? (
            <Typography color="error" align="center" sx={{ mt: 4 }}>
              Ошибка при загрузке информации об осмотрах. Пожалуйста, попробуйте
              снова.
            </Typography>
          ) : appliedGroupMode === true ? (
            consultationInfo?.inspections.map((consultation) => (
              <ConsultationCardWrapper
                key={consultation.id}
                consultation={consultation}
                allConsultations={allConsultationInfo?.inspections ?? []}
              />
            ))
          ) : (
            consultationInfo?.inspections.map((consultation) => (
              <ConsultationCard
                key={consultation.id}
                consultation={consultation}
                grouped={false}
                hasNext={false}
                isExpanded={false}
                onToggle={() => {}}
              />
            ))
          )}
        </Box>
        <ConsultationsListPagination
          page={page}
          totalPages={totalPages}
          searchParams={searchParams}
        />
      </Box>
    </Box>
  );
};
