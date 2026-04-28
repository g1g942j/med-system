import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Box, Button, Typography } from "@mui/material";
import { TextField } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { loginRequest } from "../../api/loginRequest";
import type { LoginFormData } from "../../validations/login";
import { loginSchema } from "../../validations/login";

export const LoginForm = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      navigate("/patients");
    },
    onError: (error) => {
      setServerError(
        error instanceof Error ? error.message : "Произошла ошибка при входе",
      );
    },
  });

  const onSubmit: SubmitHandler<LoginFormData> = (data) => {
    mutate(data);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - var(--navbar-height))",
      }}
    >
      <Box
        sx={{
          width: 400,
          border: "1px solid var(--border-color)",
          borderRadius: 2,
          padding: 3,
          backgroundColor: "var(--background-color)",
          boxShadow: 6,
        }}
      >
        <Typography sx={{ fontSize: 32, fontWeight: 700 }}>Вход</Typography>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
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
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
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
              Войти
            </Button>
            <Button
              disabled={isPending}
              variant="contained"
              sx={{
                marginTop: 2,
                width: "100%",
                backgroundColor: "var(--secondary-color)",
                textTransform: "none",
              }}
              disableElevation={true}
              onClick={() => navigate("/registration")}
            >
              Регистрация
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
