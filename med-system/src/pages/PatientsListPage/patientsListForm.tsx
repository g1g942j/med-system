import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Box, Button, Stack, Typography } from "@mui/material";
import { CircularProgress } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getPatientsListRequest } from "../../api/getPatientsListRequest";
import { CreatePatientModalWindow } from "./components/createPatientModalWindow";
import { PatientsListPagination } from "./components/patientsListPagination";
import { PatientsListSortFiltration } from "./components/patientsListSortFiltration";

export const PatientsListForm = () => {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("size") || "5");

  const sorting =
    (searchParams.get("sorting") as
      | "NameAsc"
      | "NameDesc"
      | "CreateAsc"
      | "CreateDesc"
      | "InspectionAsc"
      | "InspectionDesc"
      | null) ?? undefined;

  const name = searchParams.get("name") || undefined;

  const conclusionsFromURL = useMemo(() => {
    return searchParams.getAll("conclusions") as (
      | "Disease"
      | "Recovery"
      | "Death"
    )[];
  }, [searchParams]);

  const conclusions =
    conclusionsFromURL.length > 0 ? conclusionsFromURL : undefined;

  const scheduledVisits = searchParams.get("scheduledVisits") === "true";

  const onlyMine = searchParams.get("onlyMine") === "true";

  const updateSearchParams = (params: {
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
  }) => {
    const newParams = new URLSearchParams(searchParams.toString());

    newParams.set("page", params.page?.toString() || "1");
    newParams.set("size", params.size?.toString() || "5");

    if (params.sorting) {
      newParams.set("sorting", params.sorting);
    } else {
      newParams.delete("sorting");
    }

    if (params.name) {
      newParams.set("name", params.name);
    } else {
      newParams.delete("name");
    }

    newParams.delete("conclusions");
    if (params.conclusions && params.conclusions.length > 0) {
      params.conclusions.forEach((conclusion) => {
        newParams.append("conclusions", conclusion);
      });
    }

    if (params.scheduledVisits) {
      newParams.set("scheduledVisits", "true");
    } else {
      newParams.delete("scheduledVisits");
    }

    if (params.onlyMine) {
      newParams.set("onlyMine", "true");
    } else {
      newParams.delete("onlyMine");
    }

    setSearchParams(newParams);
  };

  const {
    data: patientsData,
    isLoading: isPatientLoading,
    isError: isPatientError,
  } = useQuery({
    queryKey: [
      "patients",
      page,
      pageSize,
      sorting,
      name,
      conclusions,
      scheduledVisits,
      onlyMine,
    ],
    queryFn: () =>
      getPatientsListRequest({
        page,
        size: pageSize,
        sorting,
        name,
        conclusions,
        scheduledVisits,
        onlyMine,
      }),
  });

  const totalPages = patientsData?.pagination.count ?? 1;

  const formatGender = (gender: string) => {
    if (gender === "Male") return "Мужской";
    if (gender === "Female") return "Женский";
    return gender;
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
      <Box sx={{ width: "70%" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px",
          }}
        >
          <Typography sx={{ fontWeight: "bold", fontSize: 24 }}>
            Пациенты
          </Typography>
          <Button
            startIcon={<PersonAddIcon sx={{ transform: "scaleX(-1)" }} />}
            sx={{
              textTransform: "none",
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
            }}
            onClick={openModal}
          >
            Регистрация нового пациента
          </Button>
        </Box>
        <PatientsListSortFiltration
          pageSize={pageSize}
          sorting={sorting}
          name={name}
          conclusionsFromURL={conclusionsFromURL}
          scheduledVisits={scheduledVisits}
          onlyMine={onlyMine}
          updateSearchParams={updateSearchParams}
        />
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
          {isPatientLoading ? (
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
          ) : isPatientError ? (
            <Typography color="error" align="center" sx={{ mt: 4 }}>
              Ошибка при загрузке пациентов. Пожалуйста, попробуйте снова.
            </Typography>
          ) : (
            patientsData?.patients.map((patient) => (
              <Box
                key={patient.id}
                onClick={() => navigate(`/patient/${patient.id}`)}
                sx={{
                  padding: "16px",
                  backgroundColor: "var(--background-color)",
                  borderRadius: "8px",
                  cursor: "pointer",
                  "&:hover": {
                    boxShadow: "0 2px 8px var(--primary-color)",
                    transition: "box-shadow 0.2s ease-in-out",
                  },
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: 20, mb: 1 }}>
                  {patient.name}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Typography
                    sx={{ color: "var(--secondary-color)", fontSize: 14 }}
                  >
                    Пол -
                  </Typography>
                  <Typography sx={{ fontSize: 14 }}>
                    {formatGender(patient.gender)}
                  </Typography>
                </Stack>
                {patient.birthday && (
                  <Stack direction="row" spacing={1}>
                    <Typography
                      sx={{ color: "var(--secondary-color)", fontSize: 14 }}
                    >
                      Дата рождения -
                    </Typography>
                    <Typography sx={{ fontSize: 14 }}>
                      {dayjs(patient.birthday).format("DD.MM.YYYY")}
                    </Typography>
                  </Stack>
                )}
              </Box>
            ))
          )}
        </Box>
        <PatientsListPagination
          page={page}
          totalPages={totalPages}
          searchParams={searchParams}
        />
      </Box>
      <CreatePatientModalWindow
        isModalOpen={isModalOpen}
        onClose={closeModal}
      />
    </Box>
  );
};
