import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import { Box, Button } from "@mui/material";
import { NavLink } from "react-router-dom";

type PatientsListPaginationProps = {
  page: number;
  totalPages: number;
  searchParams: URLSearchParams;
};

export const PatientsListPagination = ({
  page,
  totalPages,
  searchParams,
}: PatientsListPaginationProps) => {
  const getVisiblePages = (currentPage: number, totalPages: number) => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, 5];
    }

    if (currentPage >= totalPages - 2) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2,
    ];
  };

  const visiblePages = getVisiblePages(page, totalPages);

  const buildPageLink = (pageNum: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (pageNum === 1) {
      params.delete("page");
    } else {
      params.set("page", pageNum.toString());
    }

    const queryString = params.toString();
    return `?${queryString}`;
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 1 }}>
      <Button
        component={NavLink}
        to={buildPageLink(page - 1)}
        sx={{
          textTransform: "none",
          minWidth: 40,
          height: 40,
          border: "1px solid var(--secondary-color)",
          color: "var(--alternative-text-color)",
        }}
        disabled={page === 1}
      >
        <KeyboardArrowLeftIcon />
      </Button>

      {visiblePages.map((pageNum) => (
        <Button
          key={pageNum}
          component={NavLink}
          to={buildPageLink(pageNum)}
          sx={{
            textTransform: "none",
            color: "var(--alternative-text-color)",
            border:
              pageNum === page
                ? "3px solid var(--secondary-color)"
                : "1px solid var(--secondary-color)",
            minWidth: 40,
            height: 40,
          }}
          disabled={pageNum === page}
        >
          {pageNum}
        </Button>
      ))}

      <Button
        component={NavLink}
        to={buildPageLink(page + 1)}
        sx={{
          textTransform: "none",
          minWidth: 40,
          height: 40,
          border: "1px solid var(--secondary-color)",
          color: "var(--alternative-text-color)",
        }}
        disabled={page === totalPages}
      >
        <KeyboardArrowRightIcon />
      </Button>
    </Box>
  );
};
