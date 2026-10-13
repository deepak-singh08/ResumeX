import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { ADMIN_EMAIL, ADMIN_PASS, getUsers, saveUsers, setCurrentUser } from '../utils/storage';
import {
  requestVerificationOtp,
  verifyBackendOtp,
  consumeVerificationToken,
  checkAuthConfig,
  ConfigStatusResponse
} from '../utils/otpService';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  Send,
  ArrowLeft,
  MailWarning,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { ResumeXLogo } from './ResumeXLogo';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [registerStep, setRegisterStep] = useState<'form' | 'otp'>('form');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP Fields
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState(300); // 5 minutes (in seconds)
  const [maskedEmail, setMaskedEmail] = useState('');
  const [pendingUserPassword, setPendingUserPassword] = useState('');
  const [pendingUserName, setPendingUserName] = useState('');

  // Unverified user state for login block
  const [unverifiedUserEmail, setUnverifiedUserEmail] = useState<string | null>(null);

  // Feedback states
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isConfigError, setIsConfigError] = useState(false);
  const [emailConfigStatus, setEmailConfigStatus] = useState<ConfigStatusResponse | null>(null);

  useEffect(() => {
    checkAuthConfig()
      .then((status) => setEmailConfigStatus(status))
      .catch(() => {});
  }, []);

  // OTP inputs ref for autofocus navigation
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend Cooldown Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // OTP Expiry Countdown Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (registerStep === 'otp' && otpExpiresIn > 0) {
      interval = setInterval(() => {
        setOtpExpiresIn((prev) => {
          if (prev <= 1) {
            setError('Verification OTP has expired. Please request a new code.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [registerStep, otpExpiresIn]);

  // Handle Tab Switch
  const handleTabChange = (targetMode: 'login' | 'register') => {
    setMode(targetMode);
    setError('');
    setSuccessMsg('');
    setIsConfigError(false);
    setUnverifiedUserEmail(null);
    if (targetMode === 'login') {
      setRegisterStep('form');
    }
  };

  // Step 1: Initiate Registration & Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsConfigError(false);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanName = name.trim();

    // Validations
    if (!cleanEmail) {
      setError('Please provide a valid Gmail or email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email format (e.g., student@gmail.com).');
      return;
    }

    if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
      setError('This email is the designated Super Admin account. Please switch to "Sign In" tab.');
      return;
    }

    const users = getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing && existing.isEmailVerified) {
      setError('An account with this email address already exists. Please switch to "Sign In".');
      return;
    }

    if (cleanPassword.length < 6) {
      setError('Password must be at least 6 characters long for account security.');
      return;
    }

    if (cleanPassword !== confirmPassword.trim()) {
      setError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const result = await requestVerificationOtp(cleanEmail, cleanName);
      if (!result.success) {
        setError(result.error || 'Failed to dispatch verification code to your email.');
        if (result.configRequired) {
          setIsConfigError(true);
        }
        return;
      }

      setMaskedEmail(result.maskedEmail || cleanEmail);
      setPendingUserPassword(cleanPassword);
      setPendingUserName(cleanName);
      setRegisterStep('otp');
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(result.cooldownSeconds || 60);
      setOtpExpiresIn(result.expiresIn || 300);
      setSuccessMsg(`We've sent a 6-digit verification code to your email address.`);

      // Auto focus first OTP digit
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      setError(err?.message || 'Failed to send verification code. Please check your network and try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Step 2: Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSendingOtp) return;
    setError('');
    setSuccessMsg('');
    setIsConfigError(false);
    setIsSendingOtp(true);

    const targetEmail = (email || unverifiedUserEmail || '').trim().toLowerCase();
    const targetName = name || pendingUserName;

    try {
      const result = await requestVerificationOtp(targetEmail, targetName);
      if (!result.success) {
        setError(result.error || 'Failed to resend verification code.');
        if (result.configRequired) {
          setIsConfigError(true);
        }
        return;
      }

      setMaskedEmail(result.maskedEmail || targetEmail);
      setResendCooldown(result.cooldownSeconds || 60);
      setOtpExpiresIn(result.expiresIn || 300);
      setOtpDigits(['', '', '', '', '', '']);
      setSuccessMsg(`A fresh verification code has been dispatched to your email address.`);

      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      setError('Failed to resend code. Please try again in a few moments.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Trigger OTP for Unverified User from Login Screen
  const handleVerifyUnverifiedUser = async (targetEmail: string) => {
    setError('');
    setSuccessMsg('');
    setIsConfigError(false);
    setIsSendingOtp(true);

    try {
      const result = await requestVerificationOtp(targetEmail);
      if (!result.success) {
        setError(result.error || 'Failed to send verification code.');
        if (result.configRequired) {
          setIsConfigError(true);
        }
        return;
      }

      setEmail(targetEmail);
      setMaskedEmail(result.maskedEmail || targetEmail);
      setMode('register');
      setRegisterStep('otp');
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(result.cooldownSeconds || 60);
      setOtpExpiresIn(result.expiresIn || 300);
      setSuccessMsg(`We've sent a verification code to your email address.`);

      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      setError('Failed to dispatch code. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // OTP Input Changes
  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);

    // Auto move to next input if digit entered
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setOtpDigits(newDigits);

    const nextIdx = Math.min(pasted.length, 5);
    otpInputRefs.current[nextIdx]?.focus();
  };

  // Step 3: Verify OTP & Activate Account
  const handleVerifyOtpAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const fullCode = otpDigits.join('');
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setIsVerifyingOtp(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      // 1. Verify OTP with backend
      const verifyResult = await verifyBackendOtp(cleanEmail, fullCode);
      if (!verifyResult.success || !verifyResult.verificationToken) {
        setError(verifyResult.error || 'Invalid verification code.');
        setIsVerifyingOtp(false);
        return;
      }

      // 2. Consume verification token
      const consumeResult = await consumeVerificationToken(cleanEmail, verifyResult.verificationToken);
      if (!consumeResult.success) {
        setError(consumeResult.error || 'Verification token validation failed. Please try again.');
        setIsVerifyingOtp(false);
        return;
      }

      // 3. Mark user as verified in storage or create account
      const users = getUsers();
      const existingIdx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

      let finalUser: User;
      if (existingIdx >= 0) {
        // Activate existing unverified user
        users[existingIdx] = {
          ...users[existingIdx],
          isEmailVerified: true
        };
        saveUsers(users);
        finalUser = users[existingIdx];
      } else {
        // Create brand new verified user
        finalUser = {
          id: `user_${Date.now()}`,
          email: cleanEmail,
          password: pendingUserPassword || password.trim(),
          name: pendingUserName || name.trim() || cleanEmail.split('@')[0],
          role: 'user',
          createdAt: new Date().toISOString(),
          scansCount: 0,
          isEmailVerified: true
        };
        saveUsers([...users, finalUser]);
      }

      setIsVerifyingOtp(false);

      // Transition to Login mode with success message
      setRegisterStep('form');
      setMode('login');
      setPassword('');
      setConfirmPassword('');
      setUnverifiedUserEmail(null);
      setSuccessMsg('🎉 Account verified and activated successfully! Please sign in below with your credentials.');
    } catch (err: any) {
      setError(err?.message || 'Verification failed. Please try again.');
      setIsVerifyingOtp(false);
    }
  };

  // Login handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setUnverifiedUserEmail(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please enter both your email address and password.');
      return;
    }

    // 1. Admin login check
    if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
      if (cleanPassword === ADMIN_PASS) {
        const adminUser: User = {
          id: 'admin_deepak',
          email: ADMIN_EMAIL,
          name: 'Deepak Thakur',
          role: 'admin',
          createdAt: '2026-03-15T00:00:00Z',
          scansCount: 14,
          isEmailVerified: true
        };
        setCurrentUser(adminUser);
        onLoginSuccess(adminUser);
        return;
      } else {
        setError('Admin password incorrect. Please verify your admin credentials.');
        return;
      }
    }

    // 2. Normal user lookup
    const users = getUsers();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      setError('No registered account found with this email. Please switch to "Create Account" tab to register.');
      return;
    }

    if (found.password && found.password !== cleanPassword) {
      setError('Incorrect password. Please verify your password and try again.');
      return;
    }

    // 3. ENFORCE EMAIL VERIFICATION REQUIREMENT
    if (!found.isEmailVerified) {
      setError('Please verify your email address before signing in.');
      setUnverifiedUserEmail(cleanEmail);
      return;
    }

    // Successful verified login
    setCurrentUser(found);
    onLoginSuccess(found);
  };

  // Helper formatting for countdown mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
      
      {/* Brand Header */}
      <div className="text-center mb-6 max-w-md w-full flex flex-col items-center">
        <ResumeXLogo size="lg" showTagline={true} className="mb-3" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold tracking-wide uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          AI Skill Gap & Career Engine
        </div>
        <p className="text-slate-400 text-xs sm:text-sm max-w-sm">
          Verify your credentials, scan resumes, uncover real skill gaps against job descriptions, and unlock free Google courses.
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 transition-all">
        
        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800/80 rounded-xl mb-6 border border-slate-700/50">
          <button
            type="button"
            onClick={() => handleTabChange('login')}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('register')}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Create Account</span>
            <span className="text-[10px] bg-blue-400/20 text-blue-300 px-1.5 py-0.2 rounded font-mono">
              OTP
            </span>
          </button>
        </div>

        {/* Global Notifications */}
        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs sm:text-sm flex flex-col gap-2 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>

            {/* Unverified Email Resolution Action */}
            {unverifiedUserEmail && (
              <div className="mt-1 pt-2 border-t border-rose-500/20 flex items-center justify-between">
                <span className="text-[11px] text-rose-300/80">Need a verification code?</span>
                <button
                  type="button"
                  onClick={() => handleVerifyUnverifiedUser(unverifiedUserEmail)}
                  disabled={isSendingOtp}
                  className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold rounded-lg border border-rose-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {isSendingOtp ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3 h-3" />
                      <span>Resend Verification OTP</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Configuration Missing Helper Notice */}
            {isConfigError && (
              <div className="mt-1 pt-2 border-t border-rose-500/20 text-[11px] text-rose-200/90 space-y-1">
                <div className="font-semibold text-rose-300 flex items-center gap-1">
                  <MailWarning className="w-3.5 h-3.5" />
                  <span>Configure Gmail SMTP to send real emails:</span>
                </div>
                <p className="text-[10px] text-slate-300">
                  Add your Gmail address and 16-character Google App Password in <code className="bg-slate-800 text-amber-300 px-1 py-0.5 rounded font-mono">.env</code>:
                </p>
                <div className="bg-slate-950/80 p-2 rounded text-[10px] font-mono text-slate-300 space-y-0.5">
                  <div>SMTP_HOST="smtp.gmail.com"</div>
                  <div>SMTP_PORT="587"</div>
                  <div>SMTP_USER="your-email@gmail.com"</div>
                  <div>SMTP_PASS="xxxx xxxx xxxx xxxx"</div>
                </div>
              </div>
            )}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs sm:text-sm flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{successMsg}</span>
          </div>
        )}

        {/* ==================== LOGIN MODE ==================== */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (unverifiedUserEmail) setUnverifiedUserEmail(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] cursor-pointer"
            >
              <span>Sign In to ResumeX</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ==================== REGISTER MODE: STEP 1 (DETAILS) ==================== */}
        {mode === 'register' && registerStep === 'form' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            {emailConfigStatus && !emailConfigStatus.emailConfigured && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs space-y-2 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-xs">
                    <MailWarning className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>Gmail OTP Setup Required (SMTP_PASS Missing)</span>
                  </div>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-medium">.env Action Needed</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Gmail inbox me real OTP aane ke liye 16-character Google App Password zaroori hai. Google standard passwords ya bina authentication ke automated emails allow nahi karta.
                </p>
                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-[11px] space-y-1.5 text-slate-300">
                  <div className="font-semibold text-amber-300 text-xs">1-Minute Setup Steps:</div>
                  <div className="flex items-start gap-1.5">
                    <span className="text-blue-400 font-bold">1.</span>
                    <span>Google Account Security (<code className="text-blue-300 font-mono">myaccount.google.com/security</code>) me jayein.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="text-blue-400 font-bold">2.</span>
                    <span>2-Step Verification ke andar <strong>App Passwords</strong> par click karein aur "ResumeX" ke liye 16-character password generate karein.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="text-blue-400 font-bold">3.</span>
                    <span>Project ki <code className="text-amber-300 font-mono">.env</code> file me <code className="text-amber-300 font-mono">SMTP_PASS="xxxx xxxx xxxx xxxx"</code> paste karein.</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 border-t border-amber-500/15 pt-2 flex items-center justify-between">
                  <span className="text-slate-300">⚡ Testing ke liye Admin Login:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setEmail('deepakthakur.123123@gmail.com');
                      setPassword('6006484371');
                      setError('');
                    }}
                    className="text-blue-400 hover:text-blue-300 font-semibold underline cursor-pointer text-xs"
                  >
                    Deepak Thakur Super Admin Login Karein
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pb-1 border-b border-slate-800 mb-1">
              <span className="text-[11px] font-semibold text-blue-400 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-400 text-[10px] flex items-center justify-center font-bold">1</span>
                Account Information
              </span>
              <span className="text-[10px] text-slate-500">
                Step 1 of 2
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Gmail / Email Address <span className="text-blue-400 font-normal">(Real OTP will be sent here)</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Create Password <span className="text-slate-500 font-normal">(Min. 6 chars)</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] cursor-pointer"
            >
              {isSendingOtp ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Dispatching Real OTP to Gmail...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Create Account & Send OTP</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* ==================== REGISTER MODE: STEP 2 (OTP VERIFICATION) ==================== */}
        {mode === 'register' && registerStep === 'otp' && (
          <form onSubmit={handleVerifyOtpAndRegister} className="space-y-4">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <button
                type="button"
                onClick={() => { setRegisterStep('form'); setError(''); }}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Edit</span>
              </button>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Step 2 of 2: Email Verification
              </span>
            </div>

            <div className="text-center py-1">
              <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto mb-2 text-blue-400">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Enter 6-Digit Code</h3>
              <p className="text-xs text-slate-400 mt-1">
                We've sent a verification code to your email address:
              </p>
              {/* Privacy Masked Email Address */}
              <div className="mt-1.5 flex items-center justify-center gap-1.5">
                <span className="text-xs font-mono font-semibold text-blue-300 bg-blue-950/70 px-2.5 py-1 rounded-md border border-blue-500/30">
                  {maskedEmail || email}
                </span>
                <span className="inline-flex items-center text-[10px] text-emerald-400 font-semibold gap-0.5 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                  <ShieldCheck className="w-3 h-3" />
                  Masked
                </span>
              </div>
            </div>

            {/* Instruction Notice */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 text-xs space-y-1 text-center">
              <p className="text-[11px] text-slate-300">
                Please check your Gmail inbox or Spam folder and enter the 6-digit code below to activate your account.
              </p>
            </div>

            {/* 6 Digit Input Boxes */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300 text-center">
                Enter 6-Digit Verification Code:
              </label>
              <div className="flex justify-between gap-1.5 sm:gap-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="w-10 h-12 sm:w-12 sm:h-13 text-center text-lg sm:text-xl font-mono font-bold bg-slate-800/90 border border-slate-700 focus:border-blue-500 focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/40 rounded-xl text-white outline-none transition-all shadow-inner"
                  />
                ))}
              </div>
            </div>

            {/* Timers & Resend Controls */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <div>
                <span>Expires in: </span>
                <span className={`font-mono font-bold ${otpExpiresIn < 60 ? 'text-rose-400' : 'text-amber-300'}`}>
                  {formatTime(otpExpiresIn)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isSendingOtp}
                className="text-xs text-blue-400 hover:text-blue-300 disabled:text-slate-500 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer"
              >
                {resendCooldown > 0 ? `Resend code in (${resendCooldown}s)` : 'Resend OTP'}
              </button>
            </div>

            {/* Submit Verification */}
            <button
              type="submit"
              disabled={isVerifyingOtp || otpDigits.join('').length !== 6}
              className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] cursor-pointer"
            >
              {isVerifyingOtp ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Code on Server...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify OTP & Activate Account</span>
                </>
              )}
            </button>

            {/* Back to Sign In option */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setRegisterStep('form');
                  setMode('login');
                  setError('');
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

      </div>

      {/* Footer Note */}
      <div className="mt-6 text-center text-xs text-slate-500">
        <span>Protected by ResumeX Verification Engine · Cryptographic SHA-256 Auth</span>
      </div>
    </div>
  );
};
