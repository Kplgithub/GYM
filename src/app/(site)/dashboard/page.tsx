import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function Dashboard() {
  const user = await requireUser();
  if (user.role === "TRAINER") redirect(user.trainer?.onboardingComplete ? "/trainer" : "/trainer/onboarding");
  redirect(user.gym?.onboardingComplete ? "/gym" : "/gym/onboarding");
}
