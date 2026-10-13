import crypto from 'crypto';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

interface PendingOtpRecord {
  email: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  userName?: string;
}

interface VerifiedTokenRecord {
  email: string;
  createdAt: number;
}

// In-memory security store
const pendingOtps = new Map<string, PendingOtpRecord>();
const verifiedTokens = new Map<string, VerifiedTokenRecord>();

/**
 * Purges expired OTP records and verification tokens from memory.
 * Returns statistics on purged entries for security and diagnostic visibility.
 */
export function purgeExpiredRecords(): { purgedOtps: number; purgedTokens: number } {
  const now = Date.now();
  let purgedOtps = 0;
  let purgedTokens = 0;

  for (const [email, record] of pendingOtps.entries()) {
    if (now > record.expiresAt) {
      pendingOtps.delete(email);
      purgedOtps++;
    }
  }

  for (const [token, record] of verifiedTokens.entries()) {
    if (now > record.createdAt + 15 * 60 * 1000) {
      verifiedTokens.delete(token);
      purgedTokens++;
    }
  }

  if (purgedOtps > 0 || purgedTokens > 0) {
    console.log(
      `[ResumeX Token Cleanup] Background purge removed ${purgedOtps} expired OTP record(s) and ${purgedTokens} expired verification token(s) from memory.`
    );
  }

  return { purgedOtps, purgedTokens };
}

// Background cleanup task interval: 10 minutes (600,000 ms)
export const TOKEN_CLEANUP_INTERVAL_MS = 10 * 60 * 1000;
let cleanupIntervalTimer: ReturnType<typeof setInterval> | null = null;

/**
 * Starts the token cleanup background task that runs every 10 minutes.
 * Safely unrefs the timer in Node.js environments so it does not block graceful shutdown.
 */
export function startTokenCleanupTask(): ReturnType<typeof setInterval> {
  if (cleanupIntervalTimer) {
    return cleanupIntervalTimer;
  }

  cleanupIntervalTimer = setInterval(() => {
    try {
      purgeExpiredRecords();
    } catch (err: any) {
      console.error(
        '[ResumeX Token Cleanup] Error in token cleanup background task:',
        err?.message || err
      );
    }
  }, TOKEN_CLEANUP_INTERVAL_MS);

  // Unref timer in Node.js so it doesn't prevent event loop termination
  if (cleanupIntervalTimer && typeof cleanupIntervalTimer.unref === 'function') {
    cleanupIntervalTimer.unref();
  }

  return cleanupIntervalTimer;
}

/**
 * Stops the token cleanup background task if running.
 */
export function stopTokenCleanupTask(): void {
  if (cleanupIntervalTimer) {
    clearInterval(cleanupIntervalTimer);
    cleanupIntervalTimer = null;
  }
}

// Automatically start the 10-minute token cleanup task on module initialization
startTokenCleanupTask();

const HMAC_SECRET = process.env.OTP_SECRET || 'resumex-otp-secret-key-2026-secure';

function hashOtp(otp: string): string {
  return crypto.createHmac('sha256', HMAC_SECRET).update(otp.trim()).digest('hex');
}

/**
 * Masks an email for privacy, e.g. deepakthakur.123123@gmail.com -> de***23@gmail.com
 */
export function maskEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  const parts = clean.split('@');
  if (parts.length !== 2) return clean;
  const [local, domain] = parts;
  if (local.length <= 2) {
    return `${local[0]}*@${domain}`;
  }
  const prefix = local.slice(0, 2);
  const suffix = local.slice(-2);
  return `${prefix}***${suffix}@${domain}`;
}

export interface SendOtpResult {
  success: boolean;
  maskedEmail?: string;
  expiresIn?: number;
  cooldownSeconds?: number;
  error?: string;
  configRequired?: boolean;
}

export interface VerifyOtpResult {
  success: boolean;
  verificationToken?: string;
  attemptsRemaining?: number;
  error?: string;
}

export interface GmailSmtpConfigStatus {
  emailConfigured: boolean;
  provider: 'gmail_smtp' | 'none';
  smtpHost: string;
  smtpPort: number;
  smtpUserMasked: string;
  hasSmtpPass: boolean;
  message: string;
}

/**
 * Inspects runtime environment variables for Gmail SMTP setup.
 * Dynamically reloads .env on invocation so changes are picked up instantly.
 */
export function getEmailConfigStatus(): GmailSmtpConfigStatus {
  try {
    dotenv.config({ override: true });
  } catch {
    // Continue if dotenv reload is unavailable
  }

  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const isConfigured = Boolean(smtpUser && smtpPass);

  let message = '';
  if (!smtpUser && !smtpPass) {
    message = 'SMTP_USER and SMTP_PASS are missing in your .env file.';
  } else if (!smtpUser) {
    message = 'SMTP_USER (your Gmail address) is missing in your .env file.';
  } else if (!smtpPass) {
    message = 'SMTP_PASS (your 16-character Google App Password) is missing in your .env file.';
  } else {
    message = `Gmail SMTP configured for user ${maskEmail(smtpUser)} via ${smtpHost}:${smtpPort}.`;
  }

  return {
    emailConfigured: isConfigured,
    provider: isConfigured ? 'gmail_smtp' : 'none',
    smtpHost,
    smtpPort,
    smtpUserMasked: smtpUser ? maskEmail(smtpUser) : '',
    hasSmtpPass: Boolean(smtpPass),
    message
  };
}

/**
 * Sends a real 6-digit verification code to the user's Gmail using Nodemailer via Gmail SMTP.
 * Enforces rate limiting, 5-minute expiry, and single-use security.
 */
export async function sendVerificationOtp(
  email: string,
  userName?: string
): Promise<SendOtpResult> {
  purgeExpiredRecords();

  // Reload .env dynamically so newly saved credentials take effect immediately
  try {
    dotenv.config({ override: true });
  } catch {
    // Continue if dotenv reload is unavailable
  }

  const cleanEmail = email.trim().toLowerCase();

  // 1. Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return {
      success: false,
      error: 'Please enter a valid email address (e.g., yourname@gmail.com).'
    };
  }

  // 2. Rate Limiting: 60-second cooldown between OTP send requests for the same email
  const existing = pendingOtps.get(cleanEmail);
  const now = Date.now();
  if (existing && now - existing.lastSentAt < 60000) {
    const remainingSeconds = Math.ceil((60000 - (now - existing.lastSentAt)) / 1000);
    return {
      success: false,
      error: `Please wait ${remainingSeconds} seconds before requesting a new verification code.`,
      cooldownSeconds: remainingSeconds
    };
  }

  // 3. Verify SMTP credentials in environment
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const smtpFrom = process.env.SMTP_FROM || `"ResumeX Security" <${smtpUser || 'no-reply@resumex.ai'}>`;

  if (!smtpUser || !smtpPass) {
    const missingItem = !smtpUser && !smtpPass
      ? 'SMTP_USER (Gmail ID) aur SMTP_PASS (16-digit Google App Password)'
      : !smtpPass
      ? 'SMTP_PASS (16-digit Google App Password)'
      : 'SMTP_USER (Gmail address)';

    console.warn(`[ResumeX SMTP] Send OTP request rejected for ${maskEmail(cleanEmail)}: ${missingItem} missing in .env.`);
    return {
      success: false,
      error: `Gmail par real OTP deliver hone ke liye ${missingItem} .env file me configure hona zaroori hai. Google bina App Password ke automated emails permit nahi karta.`,
      configRequired: true
    };
  }

  // 4. Generate cryptographically secure 6-digit numeric OTP
  const rawOtp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = hashOtp(rawOtp);
  const expiresAt = now + 5 * 60 * 1000; // 5 minutes validity

  // 5. Create Nodemailer transporter targeting Gmail SMTP
  const isDirectSmtp = smtpHost === 'smtp.gmail.com';
  const transporter = nodemailer.createTransport({
    service: isDirectSmtp ? 'gmail' : undefined,
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass.replace(/\s+/g, '')
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // 6. Attempt real email dispatch via Gmail SMTP
  try {
    console.log(`[ResumeX SMTP] Connecting to Gmail SMTP (${smtpHost}:${smtpPort}) for recipient ${maskEmail(cleanEmail)}...`);

    const info = await transporter.sendMail({
      from: smtpFrom,
      to: cleanEmail,
      subject: `ResumeX Registration Verification Code: ${rawOtp}`,
      text: `Hello ${userName || 'Candidate'},\n\nYour 6-digit ResumeX verification OTP is: ${rawOtp}\n\nThis code is valid for 5 minutes. Do not share it with anyone.\n\nBest regards,\nResumeX Security Team`,
      html: generateEmailHtml(userName, rawOtp)
    });

    console.log(`[ResumeX SMTP] Verification email successfully accepted by Gmail SMTP. Message ID: ${info.messageId} (Recipient: ${maskEmail(cleanEmail)})`);
  } catch (err: any) {
    console.error(`[ResumeX SMTP Error] Failed to send email to ${maskEmail(cleanEmail)}:`, err.message);

    let userFriendlyError = err.message || 'SMTP delivery failed.';

    // Specific error mapping for Gmail SMTP
    if (err.responseCode === 535 || err.code === 'EAUTH') {
      userFriendlyError = 'Gmail SMTP Authentication Failed (535): Invalid credentials. Important: You must use a 16-character Google App Password (not your normal Gmail password). Please generate one at myaccount.google.com/security -> 2-Step Verification -> App Passwords and set it as SMTP_PASS in your .env file.';
    } else if (err.code === 'ESOCKET' || err.code === 'ETIMEDOUT' || err.code === 'ECONNREFUSED') {
      userFriendlyError = `SMTP Connection Error: Unable to reach mail server at ${smtpHost}:${smtpPort}. Please check port and internet access.`;
    } else if (err.responseCode === 550 || err.responseCode === 553) {
      userFriendlyError = `Recipient Mailbox Rejected: ${cleanEmail} could not receive the email. Please check the spelling of your address.`;
    }

    return {
      success: false,
      error: userFriendlyError
    };
  }

  // 7. Store hashed OTP in memory ONLY AFTER Gmail SMTP successfully accepts the message
  pendingOtps.set(cleanEmail, {
    email: cleanEmail,
    otpHash,
    expiresAt,
    attempts: 0,
    lastSentAt: now,
    userName
  });

  return {
    success: true,
    maskedEmail: maskEmail(cleanEmail),
    expiresIn: 300,
    cooldownSeconds: 60
  };
}

/**
 * Validates the user-entered 6-digit OTP code against the stored hash on the backend.
 * Enforces 5-minute expiry and locks after 5 failed attempts. Single-use upon success.
 */
export function verifyEnteredOtp(email: string, enteredOtp: string): VerifyOtpResult {
  purgeExpiredRecords();
  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = enteredOtp.trim().replace(/\D/g, '');

  if (!cleanOtp || cleanOtp.length !== 6) {
    return {
      success: false,
      error: 'Please enter all 6 digits of the verification code.'
    };
  }

  const record = pendingOtps.get(cleanEmail);
  if (!record) {
    return {
      success: false,
      error: 'No active verification request found for this email. Please request a new verification code.'
    };
  }

  const now = Date.now();
  if (now > record.expiresAt) {
    pendingOtps.delete(cleanEmail);
    return {
      success: false,
      error: 'Verification code has expired. Please request a new code.'
    };
  }

  if (record.attempts >= 5) {
    pendingOtps.delete(cleanEmail);
    return {
      success: false,
      error: 'Too many incorrect attempts. For security, this code has been invalidated. Please request a new code.'
    };
  }

  // Verify HMAC hash of entered OTP
  const enteredHash = hashOtp(cleanOtp);
  if (enteredHash !== record.otpHash) {
    record.attempts += 1;
    const remaining = 5 - record.attempts;
    return {
      success: false,
      error: `Incorrect verification code. Please check your email and try again. (${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} remaining)`,
      attemptsRemaining: remaining
    };
  }

  // OTP verified successfully! Delete immediately so it is strictly single-use
  pendingOtps.delete(cleanEmail);

  // Generate single-use verification token valid for 15 minutes
  const verificationToken = crypto.randomBytes(32).toString('hex');
  verifiedTokens.set(verificationToken, {
    email: cleanEmail,
    createdAt: now
  });

  console.log(`[ResumeX Security] OTP verified successfully for ${maskEmail(cleanEmail)}.`);

  return {
    success: true,
    verificationToken
  };
}

/**
 * Validates and consumes the verification token during account activation.
 */
export function consumeVerificationToken(email: string, token: string): boolean {
  const cleanEmail = email.trim().toLowerCase();
  const record = verifiedTokens.get(token);
  if (!record) return false;

  const now = Date.now();
  if (now - record.createdAt > 15 * 60 * 1000) {
    verifiedTokens.delete(token);
    return false;
  }

  if (record.email !== cleanEmail) {
    return false;
  }

  // Token consumed once
  verifiedTokens.delete(token);
  return true;
}

/**
 * Generates responsive, high-converting HTML email template for Gmail OTP verification.
 */
function generateEmailHtml(userName: string | undefined, otp: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; color: #1e293b;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #2563eb; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">ResumeX</h1>
        <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0; font-weight: 500;">AI Resume Skill Gap Analyzer & Career Intelligence</p>
      </div>
      <p style="color: #0f172a; font-size: 15px; margin: 0 0 12px 0;">Hello <strong>${userName || 'Candidate'}</strong>,</p>
      <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
        Thank you for creating an account on ResumeX. To verify your Gmail address and activate your account, please enter the following 6-digit verification code:
      </p>
      <div style="background: #f0f7ff; border: 2px dashed #3b82f6; border-radius: 12px; padding: 22px; text-align: center; margin: 24px 0;">
        <span style="font-size: 34px; font-weight: 800; letter-spacing: 10px; color: #1d4ed8; font-family: 'SF Mono', Monaco, 'Courier New', monospace; display: inline-block; padding-left: 10px;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 0 0 20px 0;">
        ⏱️ This verification code is valid for <strong>5 minutes</strong>. If you did not request this registration, no action is required and you can safely ignore this email.
      </p>
      <div style="background: #f8fafc; border-radius: 8px; padding: 12px 16px; font-size: 12px; color: #64748b; margin-bottom: 24px;">
        🔒 <strong>Security Notice:</strong> ResumeX employees will never ask you for your verification code or password.
      </div>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 11px; text-align: center; margin: 0;">
        ResumeX Automated Security Verification · Sent to ${userName ? `${userName}` : 'your registered Gmail address'}
      </p>
    </div>
  `;
}
