import { Navbar } from "../navbar/navbar";
import { LoginForm } from "./loginForm";

export function Login() {
  return (
    <div className="login">
      <Navbar />
      <LoginForm />
    </div>
  );
}
