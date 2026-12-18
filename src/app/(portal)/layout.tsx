import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isPremium } from "@/lib/access";
import { PortalShell } from "@/components/portal/PortalShell";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) return <>{children}</>;
  if (user.role === "TRAINER") {
    const t = user.trainer;
    const s = await getSettings();
    const status = !t?.onboardingComplete
      ? "Finishing profile"
      : s.pricingEnabled && !isPremium(t)
        ? "Free plan · hidden"
        : t.openToWork
          ? "Open to work"
          : "Engaged";
    return (
      <PortalShell role="TRAINER" name={t?.fullName ?? user.name} photo={t?.profilePhoto} status={status} minimal={!t?.onboardingComplete}>
        {children}
      </PortalShell>
    );
  }
  const g = user.gym;
  return (
    <PortalShell role="GYM" name={g?.name ?? user.name} photo={g?.logo} status={g ? [g.area, g.city].filter(Boolean).join(", ") : "Registering"} minimal={!g?.onboardingComplete}>
      {children}
    </PortalShell>
  );
}
