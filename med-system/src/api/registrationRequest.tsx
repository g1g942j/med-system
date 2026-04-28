import dayjs from "dayjs";

import type { RegistrationFormData } from "../validations/registration";

const toLocalString = (date: Date) => dayjs(date).format("YYYY-MM-DDTHH:mm:ss");

export const registrationRequest = async (data: RegistrationFormData) => {
  const preparedData = {
    ...data,
    birthday: toLocalString(data.birthday),
  };

  const response = await fetch(
    "https://mis-api.kreosoft.space/api/doctor/register",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preparedData),
    },
  );

  if (!response.ok) {
    let message = "Произошла ошибка при регистрации";
    try {
      const errorData = await response.json();
      message = errorData.message || message;
    } catch {
      //
    }
    throw new Error(message);
  }

  const result = await response.json();
  return result;
};
