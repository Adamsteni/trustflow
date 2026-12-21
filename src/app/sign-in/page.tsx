import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in | TrustFlow",
  description: "Sign in to your TrustFlow demo dashboard.",
};

export default function SignInPage() {
  return <AuthForm mode="sign-in" />;
}
