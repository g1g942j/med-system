export type ICD10Response = {
  records: ICD10Info[];
  pagination: {
    size: number;
    count: number;
    current: number;
  };
};

export type ICD10Info = {
  code: string;
  id: string;
  name: string;
  createTime: string;
};

const params = new URLSearchParams({
  page: "1",
  size: "3000",
});

export const getICD10ListRequest = async (): Promise<ICD10Info[]> => {
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/dictionary/icd10?" + params.toString(),
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Ошибка при получении списка заболеваний: " + response.statusText,
    );
  }

  const result: ICD10Response = await response.json();
  return result?.records || [];
};
