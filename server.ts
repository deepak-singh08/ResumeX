import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  sendVerificationOtp,
  verifyEnteredOtp,
  consumeVerificationToken,
  getEmailConfigStatus
} from './server/otpManager.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API: Check email service configuration status
app.get('/api/auth/config-status', (req, res) => {
  const diagnostics = getEmailConfigStatus();
  res.json(diagnostics);
});

// API: Send Registration Verification OTP
app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { email, userName } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email address is required.' });
    }

    const result = await sendVerificationOtp(email, userName);
    if (!result.success) {
      const statusCode = result.configRequired ? 503 : 400;
      return res.status(statusCode).json(result);
    }

    return res.json(result);
  } catch (error: any) {
    console.error('[ResumeX Server Error] /api/auth/send-otp:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

// API: Verify 6-digit OTP
app.post('/api/auth/verify-otp', (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, error: 'Email and 6-digit OTP are required.' });
    }

    const result = verifyEnteredOtp(email, otp);
    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.json(result);
  } catch (error: any) {
    console.error('[ResumeX Server Error] /api/auth/verify-otp:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

// API: Consume verification token upon account creation
app.post('/api/auth/consume-token', (req, res) => {
  try {
    const { email, token } = req.body;
    if (!email || !token) {
      return res.status(400).json({ success: false, error: 'Email and verification token are required.' });
    }

    const isValid = consumeVerificationToken(email, token);
    if (!isValid) {
      return res.status(403).json({ success: false, error: 'Invalid or expired verification token. Please verify your email again.' });
    }

    return res.json({ success: true, message: 'Token consumed successfully.' });
  } catch (error: any) {
    console.error('[ResumeX Server Error] /api/auth/consume-token:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

// Serve frontend build in production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ResumeX Production Server running on port ${PORT}`);
});
