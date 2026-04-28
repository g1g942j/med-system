import { zodResolver } from "@hookform/resolvers/zod";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import {
  Box,
  Button,
  Chip,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Alert } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { getICD10ListRootsRequest } from "../../api/getICD10RootsListRequest";
import { getInspectionsForReportRequest } from "../../api/getInspectionsForReportRequest";
import { type ReportResponse } from "../../api/getInspectionsForReportRequest";
import {
  type reportFilters,
  reportFiltersSchema,
} from "../../validations/reportFilters";

export const ReportsForm = () => {
  const [open, setOpen] = useState(true);
  const [reportData, setReportData] = useState<ReportResponse | null>(null);

  const [serverError, setServerError] = useState<string | null>(null);

  const { data: icd10Roots = [], isLoading: isICD10Loading } = useQuery({
    queryKey: ["icd10Roots"],
    queryFn: getICD10ListRootsRequest,
  });

  const { control, handleSubmit } = useForm<reportFilters>({
    resolver: zodResolver(reportFiltersSchema),
    defaultValues: {
      startDate: undefined,
      endDate: undefined,
      icd10Roots: [],
    },
  });

  const selectedRoots = useWatch({
    control,
    name: "icd10Roots",
  });

  const displayedRoots = useMemo(() => {
    const roots = selectedRoots ?? [];
    if (roots.length > 0) {
      return icd10Roots.filter((root) => roots.includes(root.id));
    }

    return icd10Roots;
  }, [icd10Roots, selectedRoots]);

  const { mutate: getReport, isPending: isReportPending } = useMutation({
    mutationFn: getInspectionsForReportRequest,
    onSuccess: (report: ReportResponse) => {
      setReportData(report);
      setServerError(null);
    },
    onError: (error) => {
      setServerError(
        error instanceof Error
          ? error.message
          : "Произошла ошибка при получении отчёта",
      );
    },
  });

  const onSubmit = (data: reportFilters) => {
    const allRoots = icd10Roots.map((root) => root.id);

    getReport({
      start: dayjs(data.startDate).format("YYYY-MM-DD"),
      end: dayjs(data.endDate).format("YYYY-MM-DD"),
      icdRoots: data.icd10Roots?.length ? data.icd10Roots : allRoots,
    });
  };

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        backgroundColor: "var(--background-color)",
        p: 2,
        borderRadius: 3,
        gap: 2,
        mt: 2,
      }}
    >
      <Stack direction="row" alignItems="center">
        <Typography sx={{ fontWeight: 700 }}>Статистика осмотров</Typography>
        <Button onClick={() => setOpen((previous) => !previous)}>
          {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
        </Button>
      </Stack>

      {open && (
        <>
          <Stack direction="row" spacing={2}>
            <Stack direction="column">
              <Typography sx={{ color: "var(--secondary-color)" }}>
                Дата с
              </Typography>
              <Controller
                name="startDate"
                control={control}
                render={({ field, fieldState }) => (
                  <DatePicker
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(value) =>
                      field.onChange(value ? value.toDate() : undefined)
                    }
                    format="DD.MM.YYYY"
                    slotProps={{
                      textField: {
                        sx: {
                          backgroundColor: "var(--text-color)",
                          width: 250,
                        },
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
            </Stack>

            <Stack direction="column">
              <Typography sx={{ color: "var(--secondary-color)" }}>
                Дата по
              </Typography>
              <Controller
                name="endDate"
                control={control}
                render={({ field, fieldState }) => (
                  <DatePicker
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(value) =>
                      field.onChange(value ? value.toDate() : undefined)
                    }
                    format="DD.MM.YYYY"
                    slotProps={{
                      textField: {
                        sx: {
                          backgroundColor: "var(--text-color)",
                          width: 250,
                        },
                        error: !!fieldState.error,
                        helperText: fieldState.error?.message,
                      },
                    }}
                  />
                )}
              />
            </Stack>

            <Stack direction="column" sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ color: "var(--secondary-color)" }}>
                МКБ-10
              </Typography>
              <Controller
                name="icd10Roots"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Button
                            onMouseDown={(event) => {
                              event?.stopPropagation();
                            }}
                            onClick={() => {
                              field.onChange([]);
                            }}
                          >
                            <CloseIcon
                              fontSize="small"
                              sx={{ color: "var(--secondary-color)" }}
                            />
                          </Button>
                        </InputAdornment>
                      ),
                    }}
                    SelectProps={{
                      IconComponent: () => null,
                      multiple: true,
                      renderValue: (value) => {
                        const selected = value as string[];
                        return (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            {selected.map((id) => {
                              const root = icd10Roots.find(
                                (item) => item.id === id,
                              );

                              return (
                                <Chip
                                  key={id}
                                  label={root?.code}
                                  deleteIcon={<CloseIcon />}
                                  onMouseDown={(event) => {
                                    event?.stopPropagation();
                                  }}
                                  onDelete={() => {
                                    field.onChange(
                                      selected.filter((item) => item !== id),
                                    );
                                  }}
                                  sx={{
                                    backgroundColor: "var(--primary-color)",
                                    color: "var(--text-color)",
                                    borderRadius: 1,
                                  }}
                                ></Chip>
                              );
                            })}
                          </Box>
                        );
                      },
                    }}
                    sx={{ backgroundColor: "var(--text-color)" }}
                    disabled={isICD10Loading}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {icd10Roots.map((root) => (
                      <MenuItem key={root.id} value={root.id}>
                        {root.code} - {root.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
          </Stack>

          <Button
            type="submit"
            disabled={isReportPending}
            sx={{
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
              textTransform: "none",
              padding: "6px 16px",
              maxWidth: 250,
            }}
          >
            Сохранить сводку
          </Button>
        </>
      )}

      {serverError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {serverError}
        </Alert>
      )}

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Пациент</TableCell>
                {displayedRoots.map((root) => (
                  <TableCell key={root.id}>{root.code}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {reportData?.records.map((record) => (
                <TableRow
                  key={`${record.patientName}-${record.patientBirthdate}`}
                >
                  <TableCell>{record.patientName}</TableCell>
                  {displayedRoots.map((root) => (
                    <TableCell key={root.id}>
                      {record.visitsByRoot[root.code] ?? 0}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {reportData && (
                <TableRow>
                  <TableCell>Итого</TableCell>
                  {displayedRoots.map((root) => (
                    <TableCell key={root.id}>
                      {reportData.summaryByRoot[root.code] ?? 0}
                    </TableCell>
                  ))}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Stack>
  );
};
