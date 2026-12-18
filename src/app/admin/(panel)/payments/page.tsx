import { db } from "@/lib/db";
import { AdminPager, PageTitle, Table, Td } from "@/components/admin/Table";
import { inr } from "@/lib/format";

export const metadata = { title: "Payments" };
const SIZE = 40;

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const { page: p, status } = await searchParams;
  const page = Math.max(Number(p) || 1, 1);
  const where = status ? { status: status as "PAID" } : {};
  const [rows, total, sum] = await Promise.all([
    db.payment.findMany({ where, include: { user: { select: { name: true, email: true } }, job: { select: { title: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE }),
    db.payment.count({ where }),
    db.payment.aggregate({ where: { status: "PAID" }, _sum: { amountPaise: true } }),
  ]);
  return (
    <>
      <PageTitle title="Payments" sub={`Total collected ${inr((sum._sum.amountPaise ?? 0) / 100)}`}>
        <form className="flex gap-2">
          <select name="status" defaultValue={status ?? ""} className="input w-40">
            <option value="">All</option>
            <option value="PAID">Paid</option>
            <option value="CREATED">Started</option>
            <option value="FAILED">Failed</option>
          </select>
          <button className="btn-ghost btn-sm">Filter</button>
        </form>
      </PageTitle>
      <Table head={["Date", "User", "Purpose", "Amount", "Status", "Razorpay IDs"]}>
        {rows.map((r) => (
          <tr key={r.id}>
            <Td className="text-xs text-muted">{r.createdAt.toLocaleString("en-IN")}</Td>
            <Td>{r.user.name}<div className="text-xs text-muted">{r.user.email}</div></Td>
            <Td className="text-xs">{r.purpose === "JOB_POST" ? `Job post${r.job ? `: ${r.job.title}` : ""}` : "Trainer premium"}</Td>
            <Td>{inr(r.amountPaise / 100)}</Td>
            <Td><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.status === "PAID" ? "bg-lime/15 text-lime" : r.status === "FAILED" ? "bg-red-500/15 text-red-300" : "bg-white/5 text-muted"}`}>{r.status}</span></Td>
            <Td className="font-mono text-[11px] text-muted">{r.razorpayOrderId ?? "—"}<br />{r.razorpayPaymentId ?? ""}</Td>
          </tr>
        ))}
      </Table>
      <AdminPager page={page} pages={Math.ceil(total / SIZE)} base="/admin/payments" q={{ status }} />
    </>
  );
}
