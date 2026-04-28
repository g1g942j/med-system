import { Box, CircularProgress } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router-dom";

import { getUserRequest } from "../api/getUserRequest";

export const ProtectedRoute = () => {
  const token = localStorage.getItem("token");

  const { isError, isPending } = useQuery({
    queryKey: ["userData"],
    queryFn: getUserRequest,
    enabled: !!token,
    retry: false,
  });

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isPending) {
    return (
      <Box
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
