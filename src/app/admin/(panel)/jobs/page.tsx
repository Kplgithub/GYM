import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { adminJobAction } from "@/app/actions/admin";
import { ActionBtn, AdminPager, PageTitle, SearchBox, Table, Td } from "@/components/admin/Table";
import { locationLine, salaryRange, timeAgo } from "@/lib/format";

export const metadata = { title: "Job posts" };
const SIZE = 30;

export default async function AdminJobs({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { q, status, page: p } = await searchParams;
  const page = Math.max(Number(p) || 1, 1);
  const where: Prisma.JobWhereInput = {
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }, { gym: { name: { contains: q, mode: "insensitive" } } }] } : {}),
    ...(status ? { status: status as "ACTIVE" } : {}),
  };
  const [rows, total] = await Promise.all([
    db.job.findMany({ where, include: { gym: { select: { name: true } }, _count: { select: { applications: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
    db.job.count({ where }),
  ]);
  return (
    <>
      <PageTitle title="Job posts" sub={`${total} posts`}>
        <SearchBox q={q} action="/admin/jobs">
          <select name="status" defaultValue={status ?? ""} className="input w-44">
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING_PAYMENT">Pending payment</option>
            <option value="CLOSED">Closed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </SearchBox>
      </PageTitle>
      <Table head={["Job", "Gym", "Location", "Salary", "Applicants", "Status", "Actions"]}>
        {rows.map((j) => (
          <tr key={j.id}>
            <Td><Link href={`/jobs/${j.slug}`} target="_blank" className="font-semibold hover:text-brand">{j.title}</Link><div className="text-xs text-muted">{timeAgo(j.createdAt)}{j.isPaid ? " · paid" : ""}</div></Td>
            <Td className="text-muted">{j.gym.name}</Td>
            <Td className="text-xs text-muted">{locationLine(j.area, j.city)}</Td>
            <Td className="text-xs">{salaryRange(j.salaryMin, j.salaryMax)}</Td>
            <Td>{j._count.applications}</Td>
            <Td className="text-xs">{j.status.replace("_", " ")}{j.expiresAt && <div className="text-muted">till {j.expiresAt.toLocaleDateString("en-IN")}</div>}</Td>
            <Td>
              <div className="flex flex-wrap gap-0.5">
                {j.status !== "ACTIVE" && <ActionBtn action={adminJobAction} id={j.id} op="activate" label="Activate 30d" />}
                {j.status === "ACTIVE" && <ActionBtn action={adminJobAction} id={j.id} op="close" label="Close" />}
                <ActionBtn action={adminJobAction} id={j.id} op="delete" label="Delete" danger />
              </div>
            </Td>
          </tr>
        ))}
      </Table>
      <AdminPager page={page} pages={Math.ceil(total / SIZE)} base="/admin/jobs" q={{ q, status }} />
    </>
  );
}
