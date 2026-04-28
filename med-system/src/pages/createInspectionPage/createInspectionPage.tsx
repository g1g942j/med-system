import { Navbar } from "../navbar/navbar";
import { CreateInspectionForm } from "./createInspectionForm";

export function CreateInspection() {
  return (
    <div className="create-inspection">
      <Navbar />
      <CreateInspectionForm />
    </div>
  );
}
