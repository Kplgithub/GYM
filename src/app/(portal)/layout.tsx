import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isPremium } from "@/lib/access";
import { PortalShell } from "@/components/portal/PortalShell";
import { db } from "@/lib/db";

/** Chats where the other side wrote after we last opened it. */
async function unreadCount(isGym: boolean, id?: string) {
  if (!id) return 0;
  const convos = await db.conversation.findMany({
    where: isGym ? { gymId: id } : { trainerId: id },
    select: { gymReadAt: true, trainerReadAt: true, messages: { where: { fromGym: !isGym }, orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } } },
    take: 200,
  });
  return convos.filter((c) => {
    const last = c.messages[0]?.createdAt;
    const read = isGym ? c.gymReadAt : c.trainerReadAt;
    return last && (!read || read < last);
  }).length;
}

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
          : t.hiredAt
            ? "Hired"
            : "Not open to work";
    return (
      <PortalShell role="TRAINER" name={t?.fullName ?? user.name} photo={t?.profilePhoto} status={status} minimal={!t?.onboardingComplete} unread={await unreadCount(false, t?.id)}>
        {children}
      </PortalShell>
    );
  }
  const g = user.gym;
  return (
    <PortalShell role="GYM" name={g?.name ?? user.name} photo={g?.logo} status={g ? [g.area, g.city].filter(Boolean).join(", ") : "Registering"} minimal={!g?.onboardingComplete} unread={await unreadCount(true, g?.id)}>
      {children}
    </PortalShell>
  );
}
