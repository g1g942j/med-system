import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";

import { createPatientRequest } from "../../../api/createPatientRequest";
import type { CreatePatientFormData } from "../../../validations/createPatient";
import { createPatientSchema } from "../../../validations/createPatient";

type CreatePatientModalWindowProps = {
  isModalOpen: boolean;
  onClose: () => void;
};

export const CreatePatientModalWindow = ({
  isModalOpen,
  onClose,
}: CreatePatientModalWindowProps) => {
  const queryClient = useQueryClient();

  const closeModal = () => {
    reset({
      name: "",
      gender: "",
      birthday: undefined,
    });
    onClose();
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreatePatientFormData>({
    resolver: zodResolver(createPatientSchema),
    defaultValues: {
      name: "",
      gender: "",
      birthday: undefined,
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createPatientRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      closeModal();
    },
    onError: (error) => {
      console.error("Ошибка создания пациента:", error);
    },
  });

  const onSubmit: SubmitHandler<CreatePatientFormData> = (data) => {
    mutate(data);
  };

  return (
    <Dialog open={isModalOpen} onClose={closeModal} fullWidth>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle sx={{ fontWeight: "bold", fontSize: 28, padding: "20px" }}>
          Регистрация пациента
        </DialogTitle>
        <DialogContent sx={{ padding: "20px" }}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  ФИО
                </Typography>
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Иванов Иван Иванович"
                  error={!!errors.name?.message}
                  helperText={errors.name?.message}
                  disabled={isPending}
                ></TextField>
              </Box>
            )}
          />
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mt: 2,
              paddingTop: "20px",
            }}
          >
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Пол
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    select
                    error={!!errors.gender}
                    helperText={errors.gender?.message}
                    disabled={isPending}
                  >
                    <MenuItem value="Male">Мужской</MenuItem>
                    <MenuItem value="Female">Женский</MenuItem>
                  </TextField>
                </Box>
              )}
            />
            <Controller
              control={control}
              name="birthday"
              render={({ field }) => (
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Дата рождения
                  </Typography>
                  <DatePicker
                    format="DD.MM.YYYY"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.birthday,
                        helperText: errors.birthday?.message,
                      },
                    }}
                    disableFuture
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(date) =>
                      field.onChange(date ? date.toDate() : undefined)
                    }
                    disabled={isPending}
                  ></DatePicker>
                </Box>
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: "20px" }}>
          <Button
            type="submit"
            fullWidth
            sx={{
              backgroundColor: "var(--primary-color)",
              color: "var(--text-color)",
              textTransform: "none",
            }}
            disabled={isPending}
          >
            Зарегистрировать
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
