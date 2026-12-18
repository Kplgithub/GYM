import Image from "next/image";
import { BadgeCheck } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain">
      <div className="container-x grid min-h-[calc(100dvh-4rem)] items-center gap-10 py-10 lg:grid-cols-[1fr_1.05fr]">
        <div className="card mx-auto w-full max-w-md p-6 sm:p-8">{children}</div>
        <div className="relative hidden h-[620px] overflow-hidden rounded-[2rem] bg-navy lg:block">
          <Image src="/images/site/coaching.webp" alt="Trainer coaching a client in a gym" fill unoptimized priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Trainers × Gyms</p>
            <p className="h-display mt-2 text-3xl !text-white">Your next gym job is one profile away.</p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              {["Free onboarding", "Open to work badge", "Hire by area"].map((x) => (
                <li key={x} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur"><BadgeCheck size={13} className="text-work" /> {x}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
