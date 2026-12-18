import { DashNav } from "../DashNav";

export const TRAINER_NAV = [
  { href: "/trainer", label: "Overview" },
  { href: "/trainer/profile", label: "Edit profile" },
  { href: "/trainer/applications", label: "My applications" },
  { href: "/jobs", label: "Browse jobs" },
  { href: "/trainer/premium", label: "Premium" },
];

export function TrainerNav({ active }: { active: string }) {
  return <DashNav items={TRAINER_NAV} active={active} />;
}
