import type { OtpSender } from "../../auth/otp.types";
import type { AppEnv } from "../../common/types";

interface EmailOtpSenderDependencies {
  from: string;
  providerUrl: string;
  providerKey: string;
  fetchImpl?: typeof fetch;
}

/**
 * Minimal transactional-email sender. Sends a POST to a generic provider
 * endpoint — adapt the payload shape when wiring a specific provider. The
 * sender is intentionally a simple interface so it can be swapped without
 * touching `otp.service`.
 */
export function createEmailOtpSender(deps: EmailOtpSenderDependencies): OtpSender {
  const doFetch = deps.fetchImpl ?? fetch;

  return {
    async send(email, code) {
      const response = await doFetch(deps.providerUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${deps.providerKey}`,
        },
        body: JSON.stringify({
          from: deps.from,
          to: email,
          subject: "Your sign-in code",
          text: `Your verification code is ${code}. It expires shortly.`,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `OTP email provider returned ${response.status} ${response.statusText}`,
        );
      }
    },
  };
}

/**
 * Dev fallback that logs the code instead of sending email. Used when no
 * provider is configured locally; never instantiated in production paths
 * because `readOtpConfig` rejects missing provider env.
 */
export function createLoggingOtpSender(): OtpSender {
  return {
    async send(email, code) {
      console.info(
        JSON.stringify({
          event: "otp.dev-send",
          email,
          code,
        }),
      );
    },
  };
}

export function resolveOtpSender(env: AppEnv["Bindings"]): OtpSender {
  return createEmailOtpSender({
    from: env.OTP_EMAIL_FROM,
    providerUrl: env.OTP_EMAIL_PROVIDER_URL,
    providerKey: env.OTP_EMAIL_PROVIDER_KEY,
  });
}
