import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a CaterPro account to get started.",
};

export default function RegisterPage() {
  return (
    <div className="site-container">
      <AuthForm mode="register" />
    </div>
  );
}
