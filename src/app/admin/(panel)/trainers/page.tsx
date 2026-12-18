import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { adminTrainerAction, adminUserBlock } from "@/app/actions/admin";
import { ActionBtn, AdminPager, PageTitle, Pill, SearchBox, Table, Td } from "@/components/admin/Table";
import { Photo } from "@/components/Photo";
import { locationLine } from "@/lib/format";

export const metadata = { title: "Trainers" };
const SIZE = 30;

export default async function AdminTrainers({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; page?: string }> }) {
  const { q, f, page: p } = await searchParams;
  const page = Math.max(Number(p) || 1, 1);
  const where: Prisma.TrainerProfileWhereInput = {
    ...(q ? { OR: [{ fullName: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }, { user: { email: { contains: q, mode: "insensitive" } } }, { phone: { contains: q } }] } : {}),
    ...(f === "premium" ? { premiumUntil: { gt: new Date() } } : {}),
    ...(f === "incomplete" ? { onboardingComplete: false } : {}),
    ...(f === "unverified" ? { isVerified: false, onboardingComplete: true } : {}),
  };
  const [rows, total] = await Promise.all([
    db.trainerProfile.findMany({ where, include: { user: { select: { id: true, email: true, isBlocked: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
    db.trainerProfile.count({ where }),
  ]);
  return (
    <>
      <PageTitle title="Trainers" sub={`${total} trainers`}>
        <SearchBox q={q} action="/admin/trainers">
          <select name="f" defaultValue={f ?? ""} className="input w-40">
            <option value="">All</option>
            <option value="premium">Premium</option>
            <option value="unverified">Unverified</option>
            <option value="incomplete">Incomplete</option>
          </select>
        </SearchBox>
      </PageTitle>
      <Table head={["Trainer", "Contact", "Location", "Stats", "Status", "Actions"]}>
        {rows.map((t) => {
          const prem = !!t.premiumUntil && t.premiumUntil > new Date();
          return (
            <tr key={t.id}>
              <Td>
                <div className="flex items-center gap-3">
                  <Photo src={t.profilePhoto} alt={t.fullName} className="h-10 w-10 shrink-0 rounded-full" sizes="40px" />
                  <Link href={`/trainers/${t.slug}`} target="_blank" className="font-semibold hover:text-brand">{t.fullName}</Link>
                </div>
              </Td>
              <Td className="text-xs text-muted">{t.user.email}<br />{t.phone}</Td>
              <Td className="text-xs text-muted">{locationLine(t.area, t.city, t.state) || "—"}</Td>
              <Td className="text-xs text-muted">{t.heightCm ?? "—"}cm · {t.weightKg ?? "—"}kg · BMI {t.bmi ?? "—"}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <Pill on={t.onboardingComplete} yes="Complete" no="Incomplete" />
                  <Pill on={t.isVerified} yes="Verified" no="Unverified" />
                  {prem && <Pill on yes={`Premium → ${t.premiumUntil!.toLocaleDateString("en-IN")}`} no="" />}
                  {t.openToWork && <Pill on yes="Open to work" no="" />}
                  {t.isHidden && <Pill on={false} yes="" no="Hidden" />}
                  {t.user.isBlocked && <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] text-red-600">Blocked</span>}
                </div>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-0.5">
                  <ActionBtn action={adminTrainerAction} id={t.id} op="verify" label={t.isVerified ? "Unverify" : "Verify"} />
                  <ActionBtn action={adminTrainerAction} id={t.id} op="hide" label={t.isHidden ? "Unhide" : "Hide"} />
                  <ActionBtn action={adminTrainerAction} id={t.id} op="premium" label="+30d premium" extra={{ days: "30" }} />
                  {prem && <ActionBtn action={adminTrainerAction} id={t.id} op="unpremium" label="End premium" />}
                  <ActionBtn action={adminUserBlock} id={t.user.id} label={t.user.isBlocked ? "Unblock" : "Block"} danger={!t.user.isBlocked} />
                </div>
              </Td>
            </tr>
          );
        })}
      </Table>
      <AdminPager page={page} pages={Math.ceil(total / SIZE)} base="/admin/trainers" q={{ q, f }} />
    </>
  );
}
