import "server-only";

/**
 * Sends the login / signup OTP by SMS.
 *
 * Providers (set SMS_PROVIDER):
 *  - "msg91"    → MSG91 Flow API. Needs MSG91_AUTH_KEY and MSG91_TEMPLATE_ID (a DLT-approved
 *                 template with an ##otp## variable; change the name with MSG91_OTP_VAR).
 *  - "fast2sms" → Fast2SMS OTP route. Needs FAST2SMS_API_KEY.
 *
 * With no provider configured, OTP test mode is used: the code is shown on screen and logged.
 * Test mode is on in development, and in production only if OTP_TEST_MODE=true (staging).
 */
export function smsProvider(): "msg91" | "fast2sms" | null {
  const p = (process.env.SMS_PROVIDER || "").toLowerCase();
  if (p === "msg91" && process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) return "msg91";
  if (p === "fast2sms" && process.env.FAST2SMS_API_KEY) return "fast2sms";
  return null;
}

export const otpTestMode = () =>
  !smsProvider() && (process.env.NODE_ENV !== "production" || process.env.OTP_TEST_MODE === "true");

export async function sendOtpSms(phone: string, code: string): Promise<void> {
  const provider = smsProvider();
  if (!provider) {
    if (otpTestMode()) {
      console.info(`[otp:test-mode] OTP for ${phone.slice(0, 2)}******${phone.slice(-2)} is ${code}`);
      return;
    }
    throw new Error("SMS is not configured");
  }

  if (provider === "msg91") {
    const res = await fetch("https://control.msg91.com/api/v5/flow", {
      method: "POST",
      headers: { authkey: process.env.MSG91_AUTH_KEY!, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        template_id: process.env.MSG91_TEMPLATE_ID,
        short_url: "0",
        recipients: [{ mobiles: `91${phone}`, [process.env.MSG91_OTP_VAR || "otp"]: code }],
      }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body?.type === "error") throw new Error(`MSG91 error: ${body?.message ?? res.status}`);
    return;
  }

  const url = new URL("https://www.fast2sms.com/dev/bulkV2");
  url.search = new URLSearchParams({ route: "otp", variables_values: code, numbers: phone, flash: "0" }).toString();
  const res = await fetch(url, { headers: { authorization: process.env.FAST2SMS_API_KEY! }, signal: AbortSignal.timeout(10000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body?.return === false) throw new Error(`Fast2SMS error: ${JSON.stringify(body?.message ?? res.status)}`);
}
