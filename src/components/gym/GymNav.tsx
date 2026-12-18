import { DashNav } from "../DashNav";

export function GymNav({ active }: { active: string }) {
  return (
    <DashNav
      active={active}
      items={[
        { href: "/gym", label: "Overview" },
        { href: "/gym/jobs/new", label: "Post a job" },
        { href: "/trainers", label: "Search trainers" },
        { href: "/gym/profile", label: "Gym profile" },
      ]}
    />
  );
}
