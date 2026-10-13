import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import dotenv from 'dotenv';
import {
  sendVerificationOtp,
  verifyEnteredOtp,
  consumeVerificationToken,
  getEmailConfigStatus
} from './server/otpManager';

dotenv.config();

function authDevServerPlugin(): Plugin {
  return {
    name: 'auth-dev-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';

        // Only handle /api/auth/* routes
        if (!url.startsWith('/api/auth/')) {
          return next();
        }

        // Helper to read JSON body
        const readBody = (): Promise<any> => {
          return new Promise((resolve) => {
            let data = '';
            req.on('data', (chunk) => {
              data += chunk;
            });
            req.on('end', () => {
              try {
                resolve(JSON.parse(data || '{}'));
              } catch {
                resolve({});
              }
            });
          });
        };

        const sendJson = (status: number, obj: any) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(obj));
        };

        // 1. Config status check
        if (url === '/api/auth/config-status' && req.method === 'GET') {
          const diagnostics = getEmailConfigStatus();
          return sendJson(200, diagnostics);
        }

        // 2. Send OTP
        if (url === '/api/auth/send-otp' && req.method === 'POST') {
          try {
            const body = await readBody();
            const { email, userName } = body;
            if (!email) {
              return sendJson(400, { success: false, error: 'Email address is required.' });
            }

            const result = await sendVerificationOtp(email, userName);
            if (!result.success) {
              return sendJson(result.configRequired ? 503 : 400, result);
            }
            return sendJson(200, result);
          } catch (err: any) {
            return sendJson(500, { success: false, error: err.message || 'Internal server error' });
          }
        }

        // 3. Verify OTP
        if (url === '/api/auth/verify-otp' && req.method === 'POST') {
          try {
            const body = await readBody();
            const { email, otp } = body;
            if (!email || !otp) {
              return sendJson(400, { success: false, error: 'Email and 6-digit OTP are required.' });
            }

            const result = verifyEnteredOtp(email, otp);
            if (!result.success) {
              return sendJson(400, result);
            }
            return sendJson(200, result);
          } catch (err: any) {
            return sendJson(500, { success: false, error: err.message || 'Internal server error' });
          }
        }

        // 4. Consume Verification Token
        if (url === '/api/auth/consume-token' && req.method === 'POST') {
          try {
            const body = await readBody();
            const { email, token } = body;
            if (!email || !token) {
              return sendJson(400, { success: false, error: 'Email and verification token are required.' });
            }

            const isValid = consumeVerificationToken(email, token);
            if (!isValid) {
              return sendJson(403, { success: false, error: 'Invalid or expired verification token. Please verify your email again.' });
            }
            return sendJson(200, { success: true, message: 'Token verified successfully.' });
          } catch (err: any) {
            return sendJson(500, { success: false, error: err.message || 'Internal server error' });
          }
        }

        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), authDevServerPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
