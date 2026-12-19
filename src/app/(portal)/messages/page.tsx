import type { Metadata } from "next";
import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Photo } from "@/components/Photo";
import { PortalTitle } from "@/components/portal/PortalTitle";
import { AutoRefresh } from "@/components/messages/Composer";
import { locationLine, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Messages", robots: { index: false } };

export default async function Inbox() {
  const user = await requireUser(undefined, "/messages");
  const isGym = user.role === "GYM";
  const where = isGym ? { gymId: user.gym?.id ?? "-" } : { trainerId: user.trainer?.id ?? "-" };
  const convos = await db.conversation.findMany({
    where,
    orderBy: { lastMessageAt: "desc" },
    include: {
      gym: { select: { name: true, logo: true, area: true, city: true } },
      trainer: { select: { fullName: true, profilePhoto: true, area: true, city: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
      <AutoRefresh every={10000} />
      <PortalTitle title="Messages" sub={isGym ? "Chats with trainers you contacted." : "Gyms that messaged you. Reply here."} />
      {convos.length === 0 ? (
        <div className="card grid place-items-center gap-3 p-10 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><MessagesSquare /></span>
          <p className="font-bold">No messages yet</p>
          <p className="max-w-sm text-sm text-muted">{isGym ? "Open a trainer's profile and tap Message trainer to start a chat." : "When a gym messages you, the chat shows up here. Keep Open to work on so gyms can find you."}</p>
          <Link href={isGym ? "/trainers" : "/trainer/jobs"} className="btn-primary btn-sm mt-2">{isGym ? "Find trainers" : "Browse jobs"}</Link>
        </div>
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {convos.map((c) => {
            const other = isGym
              ? { name: c.trainer.fullName, photo: c.trainer.profilePhoto, place: locationLine(c.trainer.area, c.trainer.city) }
              : { name: c.gym.name, photo: c.gym.logo, place: locationLine(c.gym.area, c.gym.city) };
            const last = c.messages[0];
            const readAt = isGym ? c.gymReadAt : c.trainerReadAt;
            const unread = !!last && last.fromGym !== isGym && (!readAt || readAt < last.createdAt);
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="flex items-center gap-3 p-4 transition hover:bg-slate-50">
                  <Photo src={other.photo} alt={other.name} className="h-12 w-12 shrink-0 rounded-full" sizes="48px" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={`truncate ${unread ? "font-bold" : "font-semibold"}`}>{other.name}</p>
                      <span className="shrink-0 text-xs text-muted">{timeAgo(c.lastMessageAt)}</span>
                    </div>
                    <p className={`truncate text-sm ${unread ? "font-medium text-fg" : "text-muted"}`}>
                      {last ? `${last.fromGym === isGym ? "You: " : ""}${last.body}` : `Chat started · ${other.place}`}
                    </p>
                  </div>
                  {unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
