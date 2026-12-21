import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign up | TrustFlow",
  description: "Create a TrustFlow demo account.",
};

export default function SignUpPage() {
  return <AuthForm mode="sign-up" />;
}
