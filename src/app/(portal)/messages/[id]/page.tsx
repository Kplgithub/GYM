import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Phone } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Photo } from "@/components/Photo";
import { AutoRefresh, Composer, ScrollToEnd } from "@/components/messages/Composer";
import { HireButton } from "@/components/gym/HireButton";
import { locationLine } from "@/lib/format";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

const time = (d: Date) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function Chat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(undefined, `/messages/${id}`);
  const isGym = user.role === "GYM";
  const c = await db.conversation.findFirst({
    where: { id, ...(isGym ? { gymId: user.gym?.id ?? "-" } : { trainerId: user.trainer?.id ?? "-" }) },
    include: {
      gym: { select: { id: true, name: true, logo: true, slug: true, area: true, city: true, phone: true } },
      trainer: { select: { id: true, fullName: true, profilePhoto: true, slug: true, area: true, city: true, hiredByGymId: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 300 },
    },
  });
  if (!c) notFound();
  await db.conversation.update({ where: { id }, data: isGym ? { gymReadAt: new Date() } : { trainerReadAt: new Date() } });

  const other = isGym
    ? { name: c.trainer.fullName, photo: c.trainer.profilePhoto, href: `/trainers/${c.trainer.slug}`, place: locationLine(c.trainer.area, c.trainer.city) }
    : { name: c.gym.name, photo: c.gym.logo, href: `/gyms/${c.gym.slug}`, place: locationLine(c.gym.area, c.gym.city) };
  const hired = c.trainer.hiredByGymId === c.gym.id;

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem-4.5rem)] w-full max-w-3xl flex-col px-0 sm:px-8 sm:py-6 lg:h-dvh">
      <AutoRefresh />
      <div className="card flex min-h-0 flex-1 flex-col overflow-hidden rounded-none sm:rounded-3xl">
        <header className="flex flex-wrap items-center gap-3 border-b border-line p-3 sm:p-4">
          <Link href="/messages" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100" aria-label="Back"><ArrowLeft size={18} /></Link>
          <Link href={other.href} className="flex min-w-0 flex-1 items-center gap-3">
            <Photo src={other.photo} alt={other.name} className="h-11 w-11 shrink-0 rounded-full" sizes="44px" />
            <div className="min-w-0">
              <p className="truncate font-bold hover:text-brand">{other.name}</p>
              <p className="truncate text-xs text-muted">{other.place}</p>
            </div>
          </Link>
          {!isGym && c.gym.phone && <a href={`tel:+91${c.gym.phone}`} className="btn-ghost btn-sm"><Phone size={14} /> Call</a>}
          {isGym && (hired ? <span className="inline-flex items-center gap-1 rounded-full bg-work/10 px-3 py-1.5 text-xs font-bold text-work"><BadgeCheck size={14} /> Hired</span> : <HireButton trainerId={c.trainer.id} name={c.trainer.fullName.split(" ")[0]} small />)}
        </header>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-ink/60 p-4">
          {c.messages.length === 0 && (
            <p className="mx-auto max-w-xs rounded-2xl bg-white p-4 text-center text-sm text-muted ring-1 ring-line">
              {isGym ? `Say hello to ${other.name.split(" ")[0]}. Share the role, timing and salary.` : "The gym will write here."}
            </p>
          )}
          {c.messages.map((m) => {
            const mine = m.fromGym === isGym;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-white text-fg ring-1 ring-line"}`}>
                  <p className="whitespace-pre-line break-words">{m.body}</p>
                  <p className={`mt-1 text-right text-[10px] ${mine ? "text-white/75" : "text-muted"}`}>{time(m.createdAt)}</p>
                </div>
              </div>
            );
          })}
          <ScrollToEnd count={c.messages.length} />
        </div>
        <div className="relative"><Composer conversationId={c.id} /></div>
      </div>
    </div>
  );
}
