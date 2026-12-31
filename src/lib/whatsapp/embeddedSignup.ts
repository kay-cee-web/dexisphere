/**
 * Meta's WhatsApp Embedded Signup in the browser: the Facebook SDK opens a
 * window where the customer picks or makes their business and WhatsApp
 * account and verifies the number; Meta posts the result back to this page
 * as a `WA_EMBEDDED_SIGNUP` message. Dexisphere only needs the WABA id; the
 * backend registers the number with Twilio.
 */
type FacebookSdk = {
  init: (o: { appId: string; autoLogAppEvents: boolean; xfbml: boolean; version: string }) => void;
  login: (cb: (r: unknown) => void, o: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    FB?: FacebookSdk;
    fbAsyncInit?: () => void;
  }
}

const SDK = "https://connect.facebook.net/en_US/sdk.js";
let loading: Promise<FacebookSdk> | null = null;

export function loadFacebookSdk(appId: string, version: string): Promise<FacebookSdk> {
  if (window.FB) return Promise.resolve(window.FB);
  loading ??= new Promise<FacebookSdk>((resolve, reject) => {
    window.fbAsyncInit = () => {
      window.FB!.init({ appId, autoLogAppEvents: true, xfbml: false, version });
      resolve(window.FB!);
    };
    const script = document.createElement("script");
    script.src = SDK;
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.onerror = () => {
      loading = null;
      reject(new Error("Facebook's sign-in couldn't load. Check that nothing in the browser is blocking facebook.com, then try again."));
    };
    document.body.appendChild(script);
  });
  return loading;
}

export type SignupResult = { ok: true; wabaId: string; phoneNumberId: string } | { ok: false; cancelled: boolean; message: string };

type Options = { appId: string; configId: string; solutionId: string; version: string };

/** Opens the Facebook window and resolves when Meta says it finished, was closed or failed. */
export async function launchEmbeddedSignup(o: Options): Promise<SignupResult> {
  const fb = await loadFacebookSdk(o.appId, o.version);

  return new Promise<SignupResult>((resolve) => {
    let settled = false;
    const done = (r: SignupResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("message", onMessage);
      resolve(r);
    };
    const onMessage = (event: MessageEvent) => {
      if (!/(^|\.)facebook\.com$/.test(new URL(event.origin).hostname)) return;
      let data: { type?: string; event?: string; data?: Record<string, string> };
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      if (data?.type !== "WA_EMBEDDED_SIGNUP") return;
      const d = data.data ?? {};
      if (data.event?.startsWith("FINISH") && d.waba_id) done({ ok: true, wabaId: String(d.waba_id), phoneNumberId: String(d.phone_number_id ?? "") });
      else if (data.event === "CANCEL") done({ ok: false, cancelled: true, message: d.current_step ? `Stopped at "${d.current_step}". Start again when you're ready.` : "Closed before the end." });
      else if (data.event === "ERROR") done({ ok: false, cancelled: false, message: d.error_message || "Meta reported a problem." });
    };
    window.addEventListener("message", onMessage);

    fb.login(
      // The window closed. Give Meta's message a moment to arrive before calling it a cancel.
      () => window.setTimeout(() => done({ ok: false, cancelled: true, message: "The Facebook window was closed before the end." }), 1500),
      {
        config_id: o.configId,
        auth_type: "rerequest",
        response_type: "code",
        override_default_response_type: true,
        extras: { setup: { solutionID: o.solutionId }, sessionInfoVersion: "3" },
      },
    );
  });
}
