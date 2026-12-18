import { getSettings } from "@/lib/settings";
import { razorpayConfigured } from "@/lib/razorpay";
import { PageTitle } from "@/components/admin/Table";
import { PasswordForm, SettingsForm } from "@/components/admin/AdminForms";

export const metadata = { title: "Settings" };

export default async function AdminSettings() {
  const s = await getSettings();
  return (
    <>
      <PageTitle title="Settings & pricing" />
      <div className="max-w-3xl space-y-6">
        <section className="card p-6">
          <h2 className="mb-4 font-bold">Pricing</h2>
          {!razorpayConfigured() && (
            <p className="mb-4 rounded-xl bg-ember/10 px-4 py-3 text-sm text-orange-800 ring-1 ring-ember/30">
              Razorpay keys are not set (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET). Add them before turning pricing on in production.
            </p>
          )}
          <SettingsForm s={s} />
        </section>
        <section className="card p-6">
          <h2 className="mb-4 font-bold">Admin password</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
