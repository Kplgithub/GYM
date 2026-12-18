import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { adminGymAction, adminUserBlock } from "@/app/actions/admin";
import { ActionBtn, AdminPager, PageTitle, Pill, SearchBox, Table, Td } from "@/components/admin/Table";
import { Photo } from "@/components/Photo";
import { locationLine } from "@/lib/format";

export const metadata = { title: "Gyms" };
const SIZE = 30;

export default async function AdminGyms({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page: p } = await searchParams;
  const page = Math.max(Number(p) || 1, 1);
  const where: Prisma.GymProfileWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }, { user: { email: { contains: q, mode: "insensitive" } } }] }
    : {};
  const [rows, total] = await Promise.all([
    db.gymProfile.findMany({ where, include: { user: { select: { id: true, email: true, isBlocked: true } }, _count: { select: { jobs: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
    db.gymProfile.count({ where }),
  ]);
  return (
    <>
      <PageTitle title="Gyms" sub={`${total} gyms`}><SearchBox q={q} action="/admin/gyms" /></PageTitle>
      <Table head={["Gym", "Contact", "Location", "Jobs", "Status", "Actions"]}>
        {rows.map((g) => (
          <tr key={g.id}>
            <Td>
              <div className="flex items-center gap-3">
                <Photo src={g.logo} alt={g.name} className="h-10 w-10 shrink-0 rounded-xl" sizes="40px" />
                <Link href={`/gyms/${g.slug}`} target="_blank" className="font-semibold hover:text-brand">{g.name}</Link>
              </div>
            </Td>
            <Td className="text-xs text-muted">{g.contactName}<br />{g.user.email} · {g.phone}</Td>
            <Td className="text-xs text-muted">{locationLine(g.area, g.city, g.state)}</Td>
            <Td>{g._count.jobs}</Td>
            <Td>
              <div className="flex flex-wrap gap-1">
                <Pill on={g.isVerified} yes="Verified" no="Unverified" />
                {g.isHidden && <Pill on={false} yes="" no="Hidden" />}
                {g.user.isBlocked && <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] text-red-600">Blocked</span>}
              </div>
            </Td>
            <Td>
              <div className="flex flex-wrap gap-0.5">
                <ActionBtn action={adminGymAction} id={g.id} op="verify" label={g.isVerified ? "Unverify" : "Verify"} />
                <ActionBtn action={adminGymAction} id={g.id} op="hide" label={g.isHidden ? "Unhide" : "Hide"} />
                <ActionBtn action={adminUserBlock} id={g.user.id} label={g.user.isBlocked ? "Unblock" : "Block"} danger={!g.user.isBlocked} />
              </div>
            </Td>
          </tr>
        ))}
      </Table>
      <AdminPager page={page} pages={Math.ceil(total / SIZE)} base="/admin/gyms" q={{ q }} />
    </>
  );
}
