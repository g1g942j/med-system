import dayjs from "dayjs";

import type { ChangeProfileFormData } from "../validations/changeProfile";

const toLocalString = (date: Date) => dayjs(date).format("YYYY-MM-DDTHH:mm:ss");

export const changeProfileRequest = async (data: ChangeProfileFormData) => {
  const token = localStorage.getItem("token");

  const preparedData = {
    ...data,
    birthday: toLocalString(data.birthday),
  };

  const response = await fetch(
    "https://mis-api.kreosoft.space/api/doctor/profile",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(preparedData),
    },
  );

  if (!response.ok) {
    let message = "Произошла ошибка при сохранении изменений";
    try {
      const errorData = await response.json();
      message = errorData.message || message;
    } catch {
      //
    }
    throw new Error(message);
  }

  try {
    const result = await response.json();
    return result;
  } catch {
    return null;
  }
};
