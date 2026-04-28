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

type PatientInspectionsResponse = {
  inspections: inspectionInfo[];
  pagination: {
    size: number;
    count: number;
    current: number;
  };
};

type getPatientInspectionsListParams = {
  id: string;
  page: string;
  size: string;
  icdRoots?: string[];
  grouped?: boolean;
};

export const getPatientInspectionsListRequest = async ({
  id,
  page,
  size,
  icdRoots,
  grouped,
}: getPatientInspectionsListParams): Promise<PatientInspectionsResponse> => {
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
    `https://mis-api.kreosoft.space/api/patient/${id}/inspections?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении информации об осмотрах пациента: " +
        response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
