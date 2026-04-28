import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import { Box, Button, Menu, MenuItem, Typography } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getUserRequest } from "../../api/getUserRequest";
import { logoutRequest } from "../../api/logoutRequest";
import skull from "../../assets/skull.svg";

export const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const { data: user, isSuccess } = useQuery({
    queryKey: ["userData"],
    queryFn: getUserRequest,
    enabled: !!token,
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      localStorage.removeItem("token");
      closeMenu();
      navigate("/login");
    },
  });

  const isLogin = isSuccess && !!token;

  const userNameRaw = user?.name || "Пользователь";
  const userName =
    userNameRaw.length <= 20
      ? userNameRaw
      : `${userNameRaw.substring(0, 19)}...`;

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(menuAnchorEl);

  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    setMenuAnchorEl(null);
  };

  const logout = () => {
    logoutMutation.mutate();
  };

  return (
    <Box
      sx={{
        backgroundColor: "var(--navbar-background-color)",
        height: "var(--navbar-height)",
        display: "flex",
        alignItems: "center",
        px: 3,
      }}
    >
      <Box
        component="img"
        src={skull}
        alt="Skull"
        sx={{ width: 32, height: 32, marginRight: 10 }}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
        }}
      >
        <Typography
          sx={{ fontSize: 16, fontWeight: 400, color: "var(--text-color)" }}
        >
          Try not to
        </Typography>
        <Typography
          sx={{ fontSize: 20, fontWeight: 700, color: "var(--text-color)" }}
        >
          DIE
        </Typography>
      </Box>

      {!isLogin ? (
        <Button
          sx={{
            color: "var(--text-color)",
            textTransform: "none",
            marginLeft: "auto",
          }}
          onClick={() => navigate("/login")}
        >
          Вход
        </Button>
      ) : (
        <Box
          sx={{
            display: "flex",
            flex: 1,
            gap: 1,
            marginLeft: "auto",
            paddingLeft: 5,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
            }}
          >
            <Button
              sx={{
                color: "var(--text-color)",
                textTransform: "none",
                fontWeight: 300,
              }}
              onClick={() => navigate("/patients")}
            >
              Пациенты
            </Button>
            <Button
              sx={{
                color: "var(--text-color)",
                textTransform: "none",
                fontWeight: 300,
              }}
              onClick={() => navigate("/consultations")}
            >
              Консультации
            </Button>
            <Button
              sx={{
                color: "var(--text-color)",
                textTransform: "none",
                fontWeight: 300,
              }}
              onClick={() => navigate("/reports")}
            >
              Отчёты и статистика
            </Button>
          </Box>
          <Button
            sx={{ color: "var(--text-color)", textTransform: "none" }}
            onClick={openMenu}
            endIcon={isMenuOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
          >
            {userName}
          </Button>
          <Menu
            anchorEl={menuAnchorEl}
            open={isMenuOpen}
            onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem
              onClick={() => {
                closeMenu();
                navigate("/profile");
              }}
            >
              Профиль
            </MenuItem>
            <MenuItem onClick={logout}>Выйти</MenuItem>
          </Menu>
        </Box>
      )}
    </Box>
  );
};
