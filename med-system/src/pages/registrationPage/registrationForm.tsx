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
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { getSpecialtyListRequest } from "../../api/getSpecialtyListRequest";
import { registrationRequest } from "../../api/registrationRequest";
import type { RegistrationFormData } from "../../validations/registration";
import { registrationSchema } from "../../validations/registration";

export const RegistrationForm = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: "",
      gender: "",
      birthday: undefined,
      phone: "",
      speciality: "",
      email: "",
      password: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: registrationRequest,
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      navigate("/patients");
    },
    onError: (error) => {
      setServerError(
        error instanceof Error
          ? error.message
          : "Произошла ошибка при регистрации",
      );
    },
  });

  const { data: specialtyList = [], isLoading } = useQuery({
    queryKey: ["specialtyList"],
    queryFn: getSpecialtyListRequest,
  });

  const onSubmit: SubmitHandler<RegistrationFormData> = (data) => {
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
        <Typography sx={{ fontSize: 32, fontWeight: 700 }}>
          Регистрация
        </Typography>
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
                    sx={{ flex: 1 }}
                    {...field}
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
            name="speciality"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Специальность
                </Typography>
                <TextField
                  {...field}
                  select
                  size="small"
                  margin="normal"
                  fullWidth
                  error={!!errors.speciality?.message}
                  helperText={errors.speciality?.message}
                  disabled={isPending || isLoading}
                >
                  {specialtyList.map((specialty) => (
                    <MenuItem key={specialty.id} value={specialty.id}>
                      {specialty.name}
                    </MenuItem>
                  ))}
                </TextField>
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
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <Box>
                <Typography sx={{ color: "var(--secondary-color)" }}>
                  Пароль
                </Typography>
                <TextField
                  {...field}
                  type="password"
                  size="small"
                  margin="normal"
                  fullWidth
                  error={!!errors.password?.message}
                  helperText={errors.password?.message}
                  disabled={isPending}
                />
              </Box>
            )}
          />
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
            Зарегистрироваться
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
