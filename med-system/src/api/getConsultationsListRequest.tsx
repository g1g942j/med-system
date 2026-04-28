export type diagnosisInfo = {
  code: string;
  name: string;
  description: string;
  type: string;
  id: string;
  createTime: string;
};

export type inspectionInfo = {
  previousId: string | null;
  date: string;
  conclusion: string;
  doctorId: string;
  doctor: string;
  patientId: string;
  patient: string;
  diagnosis: diagnosisInfo;
  hasChain: boolean;
  hasNested: boolean;
  id: string;
  createTime: string;
};

type ConsultationsResponse = {
  inspections: inspectionInfo[];
  pagination: {
    size: number;
    count: number;
    current: number;
  };
};

type getConsultationsListParams = {
  page: string;
  size: string;
  icdRoots?: string[];
  grouped?: boolean;
};

export const getConsultationsListRequest = async ({
  page,
  size,
  icdRoots,
  grouped,
}: getConsultationsListParams): Promise<ConsultationsResponse> => {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("size", String(size));

  if (icdRoots) {
    icdRoots.forEach((root) => params.append("icdRoots", root));
  } else {
    params.delete("icdRoots");
  }

  if (grouped) {
    params.set("grouped", "true");
  } else {
    params.delete("grouped");
  }

  const response = await fetch(
    `https://mis-api.kreosoft.space/api/consultation?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении информации о консультациях: " + response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
