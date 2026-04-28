export type ICD10Info = {
  code: string;
  id: string;
  name: string;
  createTime: string;
};

export const getICD10ListRootsRequest = async (): Promise<ICD10Info[]> => {
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/dictionary/icd10/roots",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении корней списка заболеваний: " + response.statusText,
    );
  }

  const result: ICD10Info[] = await response.json();
  return result;
};
