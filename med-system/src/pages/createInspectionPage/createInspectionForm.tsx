import { zodResolver } from "@hookform/resolvers/zod";
import AddIcon from "@mui/icons-material/Add";
import FemaleIcon from "@mui/icons-material/Female";
import MaleIcon from "@mui/icons-material/Male";
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";

import { createInspectionRequest } from "../../api/createInspectionRequest";
import { getICD10ListRequest } from "../../api/getICD10ListRequest";
import { getPatientCardRequest } from "../../api/getPatientCardRequest";
import { getPatientInspectionsListWithoutChildrenRequest } from "../../api/getPatientInspectionsListWithoutChildrenRequest";
import { getSpecialtyListRequest } from "../../api/getSpecialtyListRequest";
import {
  createInspectionSchema,
  type Inspection,
} from "../../validations/inspection";

export const CreateInspectionForm = () => {
  const [searchParam] = useSearchParams();
  const navigate = useNavigate();

  const patientId = searchParam.get("patientId");
  const previousId = searchParam.get("previousId");

  const [inspectionType, setInspectionType] = useState(!!previousId);
  const [inspectionNeedType, setInspectionNeedType] = useState(false);

  const { data: patientInfo } = useQuery({
    queryKey: ["patientInfo", patientId],
    queryFn: () => getPatientCardRequest(patientId!),
    enabled: !!patientId,
  });

  const { data: specialtyList = [], isLoading: isSpecialityLoading } = useQuery(
    {
      queryKey: ["specialtyList"],
      queryFn: getSpecialtyListRequest,
    },
  );

  const { data: ICD10List = [], isLoading: isICD10Loading } = useQuery({
    queryKey: ["ICD10List"],
    queryFn: getICD10ListRequest,
  });

  const {
    data: inspectionWithoutChildrenList,
    isLoading: isInspectionWithoutChildrenLoading,
  } = useQuery({
    queryKey: ["inspectionWithoutChildrenList", patientId],
    queryFn: () =>
      getPatientInspectionsListWithoutChildrenRequest({ id: patientId! }),
    enabled: !!patientId,
  });

  const isPatientDeath = inspectionWithoutChildrenList?.some(
    (inspection) => inspection.conclusion === "Death",
  );

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<Inspection>({
    resolver: zodResolver(createInspectionSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      date: new Date(),
      complaints: "",
      anamnesis: "",
      treatment: "",
      conclusion: "",
      nextVisitDate: undefined,
      deathDate: undefined,
      previousInspectionId: previousId || undefined,
      diagnoses: [],
      consultations: [],
    },
  });

  const {
    fields: diagnosisFields,
    append: appendDiagnosis,
    remove: removeDiagnosis,
  } = useFieldArray({
    control,
    name: "diagnoses",
  });

  const {
    fields: consultationFields,
    append: appendConsultation,
    remove: removeConsultation,
  } = useFieldArray({
    control,
    name: "consultations",
  });

  const conclusion = useWatch({
    control,
    name: "conclusion",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createInspectionRequest,
    onSuccess: () => {
      navigate(`/patient/${patientId}`);
    },
    onError: (error: Error) => {
      console.error(error.message);
    },
  });

  const onSubmit = (data: Inspection) => {
    clearErrors("date");

    if (data.previousInspectionId) {
      const previousInspection = inspectionWithoutChildrenList?.find(
        (inspection) => inspection.id === data.previousInspectionId,
      );

      if (
        previousInspection &&
        data.date <= new Date(previousInspection.date)
      ) {
        setError("date", {
          type: "manual",
          message:
            "Дата повторного осмотра должна быть позже даты предыдущего осмотра",
        });
        return;
      }
    }

    mutate({ id: patientId!, data });
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - var(--navbar-height))",
      }}
      component="form"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Box sx={{ mt: 3, width: "100%", maxWidth: 800 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 26 }}>
          Создание осмотра
        </Typography>

        <Stack
          direction="column"
          spacing={2}
          justifyContent="space-between"
          sx={{
            mt: 2,
            backgroundColor: "var(--background-color)",
            p: 2,
            borderRadius: 2,
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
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
              <Typography sx={{ fontSize: 12 }}>
                Дата рождения:{" "}
                {dayjs(patientInfo?.birthday).format("DD.MM.YYYY")}
              </Typography>
            )}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Typography
              sx={{
                fontSize: 12,
                color: !inspectionType
                  ? "var(--primary-color)"
                  : "var(--secondary-color)",
              }}
            >
              Первичный осмотр
            </Typography>
            <Switch
              checked={inspectionType}
              onChange={(e) => setInspectionType(e.target.checked)}
              disabled={!!previousId}
            />
            <Typography
              sx={{
                fontSize: 12,
                color: inspectionType
                  ? "var(--primary-color)"
                  : "var(--secondary-color)",
              }}
            >
              Повторный осмотр
            </Typography>
          </Stack>

          {inspectionType && (
            <Stack direction="column" spacing={2}>
              <Typography
                sx={{
                  color: "var(--secondary-color)",
                }}
              >
                Предыдущий осмотр
              </Typography>
              <Controller
                name="previousInspectionId"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    disabled={
                      !!previousId || isInspectionWithoutChildrenLoading
                    }
                    select
                    fullWidth
                    sx={{
                      backgroundColor: "var(--text-color)",
                    }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {inspectionWithoutChildrenList?.map((inspection) => (
                      <MenuItem key={inspection.id} value={inspection.id}>
                        {dayjs(inspection.date).format("DD.MM.YYYY HH:mm")}{" "}
                        {inspection.diagnosis.code} -{" "}
                        {inspection.diagnosis.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
          )}

          <Stack direction="column" spacing={2}>
            <Typography
              sx={{
                color: "var(--secondary-color)",
              }}
            >
              Дата осмотра
            </Typography>
            <Controller
              name="date"
              control={control}
              render={({ field, fieldState }) => (
                <DateTimePicker
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(value) =>
                    field.onChange(value ? value.toDate() : undefined)
                  }
                  format="DD.MM.YYYY HH:mm"
                  slotProps={{
                    textField: {
                      sx: { backgroundColor: "var(--text-color)", width: 250 },
                      error: !!fieldState.error,
                      helperText: fieldState.error?.message,
                    },
                  }}
                ></DateTimePicker>
              )}
            />
          </Stack>
        </Stack>

        <Stack
          direction="column"
          spacing={2}
          sx={{
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
            mt: 2,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Жалобы
          </Typography>
          <Controller
            name="complaints"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={2}
                sx={{ backgroundColor: "var(--text-color)" }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Stack>

        <Stack
          direction="column"
          spacing={2}
          sx={{
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
            mt: 2,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Анамнез заболевания
          </Typography>
          <Controller
            name="anamnesis"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={2}
                sx={{
                  backgroundColor: "var(--text-color)",
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Stack>

        <Stack
          direction="column"
          spacing={2}
          sx={{
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
            mt: 2,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Консультация
          </Typography>

          <Stack direction="column" spacing={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={inspectionNeedType}
                  onChange={(e) => setInspectionNeedType(e.target.checked)}
                />
              }
              label="Требуется консультация"
            />

            {consultationFields.map((item, index) => (
              <Stack
                key={item.id}
                direction="row"
                spacing={2}
                alignItems="flex-end"
              >
                <Stack direction="column">
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Специализация консультанта
                  </Typography>
                  <Controller
                    name={`consultations.${index}.specialityId`}
                    control={control}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        select
                        sx={{
                          minWidth: 280,
                          backgroundColor: "var(--text-color)",
                        }}
                        disabled={!inspectionNeedType || isSpecialityLoading}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        {specialtyList.map((specialty) => (
                          <MenuItem key={specialty.id} value={specialty.id}>
                            {specialty.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Stack>

                <Stack direction="column" sx={{ flex: 1 }}>
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Комментарий
                  </Typography>
                  <Controller
                    name={`consultations.${index}.comment.content`}
                    control={control}
                    disabled={!inspectionNeedType}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={1}
                        sx={{
                          backgroundColor: "var(--text-color)",
                        }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Stack>

                <Button
                  type="button"
                  onClick={() => removeConsultation(index)}
                  sx={{
                    backgroundColor: "var(--primary-color)",
                    color: "var(--text-color)",
                    textTransform: "none",
                    padding: "6px 16px",
                  }}
                >
                  Удалить консультацию
                </Button>
              </Stack>
            ))}
          </Stack>

          <Button
            type="button"
            startIcon={<AddIcon />}
            sx={{
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
              maxWidth: 250,
              textTransform: "none",
            }}
            disabled={!inspectionNeedType}
            onClick={() =>
              appendConsultation({ specialityId: "", comment: { content: "" } })
            }
          >
            Добавить консультацию
          </Button>
        </Stack>

        <Stack
          direction="column"
          spacing={2}
          sx={{
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
            mt: 2,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Диагнозы
          </Typography>
          {diagnosisFields.map((item, index) => (
            <Stack key={item.id} direction="column" spacing={2}>
              <Stack direction="column">
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Болезни
                </Typography>
                <Controller
                  name={`diagnoses.${index}.icdDiagnosisId`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      disabled={isICD10Loading}
                      sx={{ backgroundColor: "var(--text-color)" }}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    >
                      {ICD10List.map((diagnosis) => (
                        <MenuItem key={diagnosis.id} value={diagnosis.id}>
                          {diagnosis.code} - {diagnosis.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Stack>

              <Controller
                name={`diagnoses.${index}.description`}
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={2}
                    sx={{ backgroundColor: "var(--text-color)" }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />

              <Stack direction="row" justifyContent="space-between">
                <Stack direction="column">
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Тип диагноза в осмотре
                  </Typography>
                  <Controller
                    name={`diagnoses.${index}.type`}
                    control={control}
                    render={({ field, fieldState }) => (
                      <FormControl error={!!fieldState.error}>
                        <RadioGroup row {...field}>
                          <FormControlLabel
                            value="Main"
                            control={<Radio />}
                            label="Основной"
                          />
                          <FormControlLabel
                            value="Concomitant"
                            control={<Radio />}
                            label="Сопутствующий"
                          />
                          <FormControlLabel
                            value="Complication"
                            control={<Radio />}
                            label="Осложнение"
                          />
                        </RadioGroup>
                        <FormHelperText>
                          {fieldState.error?.message}
                        </FormHelperText>
                      </FormControl>
                    )}
                  />
                </Stack>
                <Button
                  type="button"
                  onClick={() => removeDiagnosis(index)}
                  sx={{
                    backgroundColor: "var(--primary-color)",
                    color: "var(--text-color)",
                    maxWidth: 200,
                    textTransform: "none",
                  }}
                >
                  Удалить диагноз
                </Button>
              </Stack>
            </Stack>
          ))}

          <Button
            type="button"
            startIcon={<AddIcon />}
            sx={{
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
              maxWidth: 200,
              textTransform: "none",
            }}
            onClick={() =>
              appendDiagnosis({
                icdDiagnosisId: "",
                description: "",
                type: "Main",
              })
            }
          >
            Добавить диагноз
          </Button>
          <FormHelperText error>
            {typeof errors.diagnoses?.message === "string"
              ? errors.diagnoses.message
              : ""}
          </FormHelperText>
        </Stack>

        <Box
          sx={{
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
            mt: 2,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Рекомендации по лечению
          </Typography>
          <Controller
            name="treatment"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={2}
                sx={{ backgroundColor: "var(--text-color)" }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Box>

        <Stack
          direction="column"
          spacing={2}
          sx={{
            mt: 2,
            backgroundColor: "var(--background-color)",
            p: 1,
            borderRadius: 1,
          }}
        >
          <Typography
            sx={{
              color: "var(--primary-color)",
              fontWeight: "bold",
              fontSize: 18,
            }}
          >
            Заключение
          </Typography>
          <Stack direction="row" spacing={2} alignItems="flex-end">
            <Stack direction="column" spacing={1}>
              <Typography sx={{ color: "var(--secondary-color)" }}>
                Заключение
              </Typography>
              <Controller
                name="conclusion"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    sx={{ backgroundColor: "var(--text-color)", width: 200 }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    <MenuItem value="Disease">Болезнь</MenuItem>
                    <MenuItem value="Death">Смерть</MenuItem>
                    <MenuItem value="Recovery">Выздоровление</MenuItem>
                  </TextField>
                )}
              />
            </Stack>
            {conclusion === "Disease" ? (
              <Stack direction="column">
                <Typography>Дата следующего визита</Typography>
                <Controller
                  name="nextVisitDate"
                  control={control}
                  render={({ field, fieldState }) => (
                    <DateTimePicker
                      value={field.value ? dayjs(field.value) : null}
                      onChange={(value) =>
                        field.onChange(value ? value.toDate() : undefined)
                      }
                      format="DD.MM.YYYY HH:mm"
                      slotProps={{
                        textField: {
                          sx: {
                            width: 250,
                            backgroundColor: "var(--text-color)",
                          },
                          error: !!fieldState.error,
                          helperText: fieldState.error?.message,
                        },
                      }}
                      disableFuture
                    ></DateTimePicker>
                  )}
                />
              </Stack>
            ) : (
              conclusion == "Death" &&
              !isPatientDeath && (
                <Stack direction="column">
                  <Typography>Дата и время смерти</Typography>
                  <Controller
                    name="deathDate"
                    control={control}
                    render={({ field, fieldState }) => (
                      <DateTimePicker
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(value) =>
                          field.onChange(value ? value.toDate() : undefined)
                        }
                        format="DD.MM.YYYY HH:mm"
                        slotProps={{
                          textField: {
                            sx: {
                              width: 250,
                              backgroundColor: "var(--text-color)",
                            },
                            error: !!fieldState.error,
                            helperText: fieldState.error?.message,
                          },
                        }}
                        disableFuture
                      />
                    )}
                  />
                </Stack>
              )
            )}
          </Stack>
        </Stack>

        <Stack
          direction="row"
          spacing={2}
          sx={{ mt: 2, alignItems: "center", justifyContent: "center", pb: 4 }}
        >
          <Button
            type="submit"
            sx={{
              textTransform: "none",
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
            }}
            disabled={isPending}
          >
            Сохранить осмотр
          </Button>
          <Button
            type="button"
            sx={{
              textTransform: "none",
              backgroundColor: "var(--secondary-color)",
              color: "var(--text-color)",
            }}
            onClick={() => {
              navigate(`/patient/${patientId}`);
            }}
            disabled={isPending}
          >
            Отмена
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};
