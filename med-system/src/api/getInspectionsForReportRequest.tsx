type ReportRecord = {
  patientName: string;
  patientBirthdate: string;
  gender: string;
  visitsByRoot: Record<string, number>;
};

export type ReportResponse = {
  filters: {
    start: string;
    end: string;
    icdRoots: string[];
  };
  records: ReportRecord[];
  summaryByRoot: Record<string, number>;
};

type FiltersParams = {
  start: string;
  end: string;
  icdRoots?: string[];
};

export const getInspectionsForReportRequest = async ({
  start,
  end,
  icdRoots,
}: FiltersParams): Promise<ReportResponse> => {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams();
  params.set("start", String(start));
  params.set("end", String(end));

  params.delete("icdRoots");
  if (icdRoots) {
    icdRoots.forEach((root) => params.append("icdRoots", root));
  }

  const response = await fetch(
    `https://mis-api.kreosoft.space/api/report/icdrootsreport?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении данных для отчёта: " + response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
