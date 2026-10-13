export interface SendOtpResponse {
  success: boolean;
  maskedEmail?: string;
  expiresIn?: number;
  cooldownSeconds?: number;
  error?: string;
  configRequired?: boolean;
}

export interface VerifyOtpResponse {
  success: boolean;
  verificationToken?: string;
  attemptsRemaining?: number;
  error?: string;
}

export interface ConfigStatusResponse {
  emailConfigured: boolean;
  provider: 'gmail_smtp' | 'none';
  smtpHost?: string;
  smtpPort?: number;
  smtpUserMasked?: string;
  hasSmtpPass?: boolean;
  message?: string;
}

/**
 * Checks if the backend has email dispatch credentials (Resend or SMTP) configured.
 */
export async function checkAuthConfig(): Promise<ConfigStatusResponse> {
  try {
    const res = await fetch('/api/auth/config-status');
    if (res.ok) {
      return await res.json();
    }
    return { emailConfigured: false, provider: 'none' };
  } catch {
    return { emailConfigured: false, provider: 'none' };
  }
}

/**
 * Requests the backend to generate a cryptographically secure 6-digit OTP
 * and send it to the user's real email address.
 */
export async function requestVerificationOtp(
  email: string,
  userName?: string
): Promise<SendOtpResponse> {
  const cleanEmail = email.trim().toLowerCase();

  try {
    const response = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: cleanEmail,
        userName: userName?.trim() || cleanEmail.split('@')[0],
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `Server responded with status ${response.status}`,
        configRequired: data.configRequired || false,
        cooldownSeconds: data.cooldownSeconds
      };
    }

    return {
      success: true,
      maskedEmail: data.maskedEmail,
      expiresIn: data.expiresIn || 300,
      cooldownSeconds: data.cooldownSeconds || 60
    };
  } catch (err: any) {
    return {
      success: false,
      error: `Network error: ${err.message || 'Unable to connect to authentication server.'}`
    };
  }
}

/**
 * Sends the user-entered 6 digits to the backend for SHA-256 HMAC verification.
 */
export async function verifyBackendOtp(
  email: string,
  otp: string
): Promise<VerifyOtpResponse> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim().replace(/\D/g, '');

  if (cleanOtp.length !== 6) {
    return {
      success: false,
      error: 'Please enter all 6 digits of your verification code.'
    };
  }

  try {
    const response = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: cleanEmail,
        otp: cleanOtp,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to verify OTP code.',
        attemptsRemaining: data.attemptsRemaining
      };
    }

    return {
      success: true,
      verificationToken: data.verificationToken
    };
  } catch (err: any) {
    return {
      success: false,
      error: `Network error: ${err.message || 'Unable to reach verification server.'}`
    };
  }
}

/**
 * Consumes the single-use verification token to activate user account.
 */
export async function consumeVerificationToken(
  email: string,
  token: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('/api/auth/consume-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        token,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Verification token is invalid or has expired.'
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Failed to validate verification token.'
    };
  }
}
