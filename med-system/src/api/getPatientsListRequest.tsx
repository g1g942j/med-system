export type patientInfo = {
  name: string;
  birthday: string;
  gender: string;
  id: string;
  createTime: string;
};

type PatientsResponse = {
  patients: patientInfo[];
  pagination: {
    size: number;
    count: number;
    current: number;
  };
};

type GetPatientsListParams = {
  page?: number;
  size?: number;
  sorting?: string;
  name?: string;
  conclusions?: ("Disease" | "Recovery" | "Death")[];
  scheduledVisits?: boolean;
  onlyMine?: boolean;
};

export const getPatientsListRequest = async ({
  page,
  size,
  sorting,
  name,
  conclusions,
  scheduledVisits,
  onlyMine,
}: GetPatientsListParams): Promise<PatientsResponse> => {
  const params = new URLSearchParams({
    scheduledVisits: scheduledVisits?.toString() || "false",
    onlyMine: onlyMine?.toString() || "false",
    page: page?.toString() || "1",
    size: size?.toString() || "5",
  });

  if (sorting) {
    params.append("sorting", sorting);
  }

  if (name) {
    params.append("name", name);
  }

  if (conclusions && conclusions.length > 0) {
    conclusions.forEach((conclusion) => {
      params.append("conclusions", conclusion);
    });
  }

  const token = localStorage.getItem("token");

  const response = await fetch(
    "https://mis-api.kreosoft.space/api/patient?" + params.toString(),
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении списка пациентов: " + response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
