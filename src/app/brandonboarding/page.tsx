"use client";

import { redirect } from "next/navigation";

export default function BrandAfterLoginPage() {
  redirect("/brand/onboarding/step-1");
}
