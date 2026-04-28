import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";

import { changeProfileRequest } from "../../api/changeProfileRequest";
import { getUserRequest } from "../../api/getUserRequest";
import type { ChangeProfileFormData } from "../../validations/changeProfile";
import { changeProfileSchema } from "../../validations/changeProfile";

export const ProfileForm = () => {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const token = localStorage.getItem("token");

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangeProfileFormData>({
    resolver: zodResolver(changeProfileSchema),
    defaultValues: {
      email: "",
      name: "",
      birthday: undefined,
      gender: "",
      phone: "",
    },
  });

  const {
    data: user,
    isError,
    error,
  } = useQuery({
    queryKey: ["userData"],
    queryFn: getUserRequest,
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (user) {
      reset({
        email: user.email,
        name: user.name,
        birthday: user.birthday ? new Date(user.birthday) : undefined,
        gender: user.gender,
        phone: user.phone,
      });
    }
  }, [user, reset]);

  const { mutate, isPending } = useMutation({
    mutationFn: changeProfileRequest,
    onSuccess: () => {
      setServerError(null);
      queryClient.invalidateQueries({ queryKey: ["userData"] });
    },
    onError: (error) => {
      setServerError(
        error instanceof Error
          ? error.message
          : "Произошла ошибка при сохранении изменений",
      );
    },
  });

  const onSubmit: SubmitHandler<ChangeProfileFormData> = (data) => {
    mutate(data);
  };

  const onInvalid = (errs: unknown) => {
    console.error("Ошибки валидации:", errs);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - var(--navbar-height))",
        py: 8,
      }}
    >
      <Box
        sx={{
          width: 600,
          border: "1px solid var(--border-color)",
          borderRadius: 2,
          padding: 3,
          backgroundColor: "var(--background-color)",
          boxShadow: 6,
        }}
      >
        <Typography sx={{ fontSize: 32, fontWeight: 700 }}>Профиль</Typography>
        <Box component="form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Имя
                </Typography>
                <TextField
                  {...field}
                  placeholder="Иванов Иван Иванович"
                  size="small"
                  margin="normal"
                  fullWidth
                  error={!!errors.name?.message}
                  helperText={errors.name?.message}
                  disabled={isPending}
                />
              </Box>
            )}
          />
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mt: 1,
              mb: 1,
              alignItems: "flex-start",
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
                    sx={{ flex: 1 }}
                    select
                    size="small"
                    margin="normal"
                    fullWidth
                    error={!!errors.gender?.message}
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
                <Box>
                  <Typography sx={{ color: "var(--secondary-color)" }}>
                    Дата рождения
                  </Typography>
                  <DatePicker
                    format="DD.MM.YYYY"
                    disableFuture
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(date) =>
                      field.onChange(date ? date.toDate() : undefined)
                    }
                    disabled={isPending}
                    slotProps={{
                      textField: {
                        error: !!errors.birthday,
                        helperText: errors.birthday?.message,
                      },
                    }}
                  />
                </Box>
              )}
            />
          </Box>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Телефон
                </Typography>
                <TextField
                  {...field}
                  placeholder="+7 (xxx) xxx-xx-xx"
                  size="small"
                  margin="normal"
                  fullWidth
                  error={!!errors.phone?.message}
                  helperText={errors.phone?.message}
                  disabled={isPending}
                />
              </Box>
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Email
                </Typography>
                <TextField
                  {...field}
                  placeholder="name@example.com"
                  size="small"
                  margin="normal"
                  fullWidth
                  error={!!errors.email?.message}
                  helperText={errors.email?.message}
                  disabled={isPending}
                />
              </Box>
            )}
          />
          {isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error instanceof Error
                ? error.message
                : "Произошла ошибка при загрузке данных пользователя"}
            </Alert>
          )}
          {serverError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {serverError}
            </Alert>
          )}
          <Button
            type="submit"
            disabled={isPending}
            variant="contained"
            disableElevation={true}
            sx={{
              marginTop: 2,
              width: "100%",
              backgroundColor: "var(--primary-color)",
              textTransform: "none",
            }}
          >
            Сохранить изменения
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
