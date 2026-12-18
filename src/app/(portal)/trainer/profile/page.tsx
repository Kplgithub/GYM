import type { Metadata } from "next";
import { PortalTitle } from "@/components/portal/PortalTitle";
import Link from "next/link";
import { requireTrainer } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteTrainerPhoto } from "@/app/actions/trainer";
import { BasicsForm, BodyForm, LocationForm, PhotosForm, SkillsForm } from "@/components/trainer/StepForms";
import { Photo } from "@/components/Photo";

export const metadata: Metadata = { title: "Edit profile", robots: { index: false } };

const TABS = ["About", "Location", "Body stats", "Skills", "Photos"];

export default async function EditTrainer({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string }> }) {
  const { user, trainer } = await requireTrainer();
  const sp = await searchParams;
  const tab = Math.min(Math.max(Number(sp.tab) || 1, 1), 5);
  const photos = tab === 5 ? await db.trainerPhoto.findMany({ where: { trainerId: trainer.id }, orderBy: { order: "asc" } }) : [];
  const props = { t: trainer, mode: "edit" as const };
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Edit profile" sub="Keep your photos and stats fresh. Gyms notice." />
      <div className="mb-6 flex gap-2 overflow-x-auto">
        {TABS.map((t, i) => (
          <Link key={t} href={`/trainer/profile?tab=${i + 1}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${tab === i + 1 ? "bg-fg text-white" : "bg-fg/5 text-soft hover:bg-fg/10"}`}>
            {t}
          </Link>
        ))}
      </div>
      {sp.saved && <p className="mb-4 rounded-xl bg-brand/10 px-4 py-2.5 text-sm text-brand ring-1 ring-brand/30">Saved ✓</p>}
      <div className="card max-w-3xl p-5 sm:p-8">
        {tab === 1 && <BasicsForm {...props} defaults={{ name: user.name, phone: user.phone, email: user.email ?? "" }} />}
        {tab === 2 && <LocationForm {...props} />}
        {tab === 3 && <BodyForm {...props} />}
        {tab === 4 && <SkillsForm {...props} />}
        {tab === 5 && (
          <div className="space-y-8">
            {photos.length > 0 && (
              <div>
                <span className="label">Your physique photos</span>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {photos.map((p) => (
                    <div key={p.id} className="relative">
                      <Photo src={p.url} alt="Physique photo" className="aspect-[3/4] rounded-xl" sizes="200px" />
                      <form action={deleteTrainerPhoto} className="absolute right-1.5 top-1.5">
                        <input type="hidden" name="id" value={p.id} />
                        <button className="rounded-full bg-black/70 px-2 py-1 text-xs text-red-600 hover:bg-black">Remove</button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <PhotosForm {...props} />
          </div>
        )}
      </div>
    </div>
  );
}
