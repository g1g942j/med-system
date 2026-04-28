export type userInfo = {
  name: string;
  birthday: string;
  gender: string;
  email: string;
  phone: string;
  id: string;
  createTime: string;
};

export const getUserRequest = async (): Promise<userInfo> => {
  const token = localStorage.getItem("token");
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/doctor/profile",
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Ошибка при получении профиля: " + response.statusText);
  }

  const result = await response.json();
  return result;
};
