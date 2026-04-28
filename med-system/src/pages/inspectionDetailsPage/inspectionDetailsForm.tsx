import { useParams } from "react-router-dom";

export const InspectionDetailsForm = () => {
  const { id } = useParams();

  return <div>Детали осмотра по ID: {id}</div>;
};
