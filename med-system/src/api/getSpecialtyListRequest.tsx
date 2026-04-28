export type specialityInfo = {
  name: string;
  id: string;
  createTime: string;
};

type specialtiesResponse = {
  specialties: specialityInfo[];
  pagination: {
    size: number;
    count: number;
    current: number;
  };
};

const params = new URLSearchParams({
  page: "1",
  size: "100",
});

export const getSpecialtyListRequest = async (): Promise<specialityInfo[]> => {
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/dictionary/speciality?" +
      params.toString(),
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении списка специальностей: " + response.statusText,
    );
  }

  const result: specialtiesResponse = await response.json();
  return result.specialties;
};
