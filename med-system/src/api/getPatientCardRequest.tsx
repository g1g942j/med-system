export type patientInfo = {
  id: string;
  createTime: string;
  name: string;
  birthday: string;
  gender: string;
};

export const getPatientCardRequest = async (
  id: string,
): Promise<patientInfo> => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `https://mis-api.kreosoft.space/api/patient/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении информации о пациенте: " + response.statusText,
    );
  }

  const result = await response.json();
  return result;
};
