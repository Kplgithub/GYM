import Link from "next/link";
import { db } from "@/lib/db";
import { AdminPager, PageTitle, Table, Td } from "@/components/admin/Table";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";
import { timeAgo } from "@/lib/format";

export const metadata = { title: "Applications" };
const SIZE = 40;

export default async function AdminApplications({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(Number((await searchParams).page) || 1, 1);
  const [rows, total] = await Promise.all([
    db.application.findMany({ include: { trainer: { select: { fullName: true, slug: true } }, job: { select: { title: true, slug: true, gym: { select: { name: true } } } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
    db.application.count(),
  ]);
  return (
    <>
      <PageTitle title="Applications" sub={`${total} applications`} />
      <Table head={["Trainer", "Job", "Gym", "Status", "When"]}>
        {rows.map((a) => (
          <tr key={a.id}>
            <Td><Link className="hover:text-brand" href={`/trainers/${a.trainer.slug}`} target="_blank">{a.trainer.fullName}</Link></Td>
            <Td><Link className="hover:text-brand" href={`/jobs/${a.job.slug}`} target="_blank">{a.job.title}</Link></Td>
            <Td className="text-muted">{a.job.gym.name}</Td>
            <Td>{APPLICATION_STATUS_LABEL[a.status]}</Td>
            <Td className="text-muted">{timeAgo(a.createdAt)}</Td>
          </tr>
        ))}
      </Table>
      <AdminPager page={page} pages={Math.ceil(total / SIZE)} base="/admin/applications" q={{}} />
    </>
  );
}
