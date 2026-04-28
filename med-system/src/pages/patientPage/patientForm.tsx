{
  /* Подумать над рефакторингом, мб сделать папку глобальных компонентов, не перерастёт ли в огромную вещь*/
}

import FemaleIcon from "@mui/icons-material/Female";
import MaleIcon from "@mui/icons-material/Male";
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
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { getICD10ListRootsRequest } from "../../api/getICD10RootsListRequest";
import { getPatientCardRequest } from "../../api/getPatientCardRequest";
import { getPatientInspectionsListRequest } from "../../api/getPatientInspectionsListRequest";
import { InspectionCard } from "./components/inspectionCard";
import { InspectionCardWrapper } from "./components/inspectionCardWrapper";
import { PatientPagination } from "./components/patientInspectionsPagination";

export const PatientForm = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("size") || "5");
  const appliedGroupMode = searchParams.get("grouped") === "true";

  const [pageSizeInput, setPageSizeInput] = useState(pageSize);

  useEffect(() => {
    setPageSizeInput(pageSize);
  }, [pageSize]);

  const { data: patientInfo } = useQuery({
    queryKey: ["patientInfo", id],
    queryFn: () => getPatientCardRequest(id!),
    enabled: !!id,
  });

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
    data: inspectionInfo,
    isLoading: isInspectionLoading,
    isError: isInspectionError,
  } = useQuery({
    queryKey: [
      "patientInspections",
      id,
      page,
      pageSize,
      icd10FromUrl,
      groupModeFromUrl,
    ],
    queryFn: () =>
      getPatientInspectionsListRequest({
        id: id!,
        page: String(page),
        size: String(pageSize),
        icdRoots: icd10FromUrl.length > 0 ? icd10FromUrl : undefined,
        grouped: groupModeFromUrl,
      }),
    enabled: !!id,
  });

  const hasInspection = (inspectionInfo?.pagination.count ?? 0) > 0;

  const totalSize =
    (inspectionInfo?.pagination.count ?? 0) *
    (inspectionInfo?.pagination.size ?? 0);

  const { data: allInspectionInfo, isLoading: isAllInspectionLoading } =
    useQuery({
      queryKey: ["patientAllInspections", id, totalSize],
      queryFn: () =>
        getPatientInspectionsListRequest({
          id: id!,
          page: "1",
          size: String(totalSize),
          grouped: false,
        }),
      enabled: !!id && !!inspectionInfo && hasInspection,
    });

  const totalPages = inspectionInfo?.pagination.count ?? 1;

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

  const isPatientDied = useMemo(() => {
    if (!allInspectionInfo?.inspections) {
      return false;
    }

    return allInspectionInfo.inspections.some(
      (inspection) => inspection.conclusion === "Death",
    );
  }, [allInspectionInfo]);

  const isCreateInspectionDisabled =
    isPatientDied ||
    isInspectionLoading ||
    (hasInspection && isAllInspectionLoading);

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
            Медицинская карта пациента
          </Typography>
          <Button
            disabled={isCreateInspectionDisabled}
            sx={{
              textTransform: "none",
              backgroundColor: "var(--primary-color)",
              color: isPatientDied
                ? "var(--death-patient-color)"
                : "var(--text-color)",
              "&.Mui-disabled": {
                backgroundColor: "var(--text-color)",
                color: isPatientDied
                  ? "var(--death-patient-color)"
                  : "var(--text-color)",
              },
            }}
            onClick={() => {
              navigate(`/inspection/create?patientId=${id}`);
            }}
          >
            {isPatientDied ? "Умер" : "Добавить осмотр"}
          </Button>
        </Stack>
        <Stack
          direction="row"
          spacing={2}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2 }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography sx={{ fontWeight: "bold" }}>
              {patientInfo?.name}
            </Typography>
            {patientInfo?.gender === "Female" ? (
              <FemaleIcon color="primary" />
            ) : (
              <MaleIcon color="primary" />
            )}
          </Stack>
          {patientInfo?.birthday && (
            <Typography>
              Дата рождения: {dayjs(patientInfo?.birthday).format("DD.MM.YYYY")}
            </Typography>
          )}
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
          {isInspectionLoading ||
          (isAllInspectionLoading && appliedGroupMode === true) ? (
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
          ) : isInspectionError ? (
            <Typography color="error" align="center" sx={{ mt: 4 }}>
              Ошибка при загрузке информации об осмотрах. Пожалуйста, попробуйте
              снова.
            </Typography>
          ) : appliedGroupMode === true ? (
            inspectionInfo?.inspections.map((inspection) => (
              <InspectionCardWrapper
                key={inspection.id}
                inspection={inspection}
                allInspection={allInspectionInfo?.inspections ?? []}
              />
            ))
          ) : (
            inspectionInfo?.inspections.map((inspection) => (
              <InspectionCard
                key={inspection.id}
                inspection={inspection}
                grouped={false}
                hasNext={false}
                isExpanded={false}
                onToggle={() => {}}
              />
            ))
          )}
        </Box>
        <PatientPagination
          page={page}
          totalPages={totalPages}
          searchParams={searchParams}
        />
      </Box>
    </Box>
  );
};
