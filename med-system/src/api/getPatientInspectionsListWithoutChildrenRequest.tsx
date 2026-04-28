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

type getPatientInspectionsListWithoutChildrenParams = {
  id: string;
};

export const getPatientInspectionsListWithoutChildrenRequest = async ({
  id,
}: getPatientInspectionsListWithoutChildrenParams): Promise<
  inspectionInfo[]
> => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `https://mis-api.kreosoft.space/api/patient/${id}/inspections/search`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении информации об осмотрах пациента без детей: " +
        response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
