import { Hono } from "npm:hono";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

// Simplified TOTP implementation for Deno
const generateTOTPSecret = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  for (let i = 0; i < 32; i++) {
    secret += chars[Math.floor(Math.random() * chars.length)];
  }
  return secret;
};

const base32Decode = (base32: string) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const char of base32) {
    const val = alphabet.indexOf(char.toUpperCase());
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, '0');
  }

  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.substr(i * 8, 8), 2);
  }
  return bytes;
};

const hmacSHA1 = async (key: Uint8Array, message: Uint8Array) => {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, message));
};

const generateTOTP = async (secret: string, time?: number) => {
  let epoch = Math.floor((time || Date.now()) / 1000 / 30);
  const message = new Uint8Array(8);
  for (let i = 7; i >= 0; i--) {
    message[i] = epoch & 0xff;
    epoch >>= 8;
  }

  const secretBytes = base32Decode(secret);
  const hash = await hmacSHA1(secretBytes, message);
  const offset = hash[hash.length - 1] & 0xf;
  const binary = ((hash[offset] & 0x7f) << 24) |
                 ((hash[offset + 1] & 0xff) << 16) |
                 ((hash[offset + 2] & 0xff) << 8) |
                 (hash[offset + 3] & 0xff);

  const otp = binary % 1000000;
  return otp.toString().padStart(6, '0');
};

const generateBackupCodes = () => {
  const codes: string[] = [];
  for (let i = 0; i < 8; i++) {
    let code = '';
    for (let j = 0; j < 8; j++) {
      code += Math.floor(Math.random() * 10);
    }
    codes.push(code);
  }
  return codes;
};

export const mfaRoutes = new Hono();

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

// Generate MFA secret
mfaRoutes.post("/generate", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const secret = generateTOTPSecret();
    const qrCode = `otpauth://totp/RecenterHub:${user.email}?secret=${secret}&issuer=RecenterHub`;

    // Store the secret temporarily (not verified yet)
    await kv.set(`mfa_pending:${user.id}`, {
      secret,
      createdAt: new Date().toISOString(),
    });

    return c.json({ secret, qrCode });
  } catch (error) {
    console.error("Error generating MFA secret:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Verify MFA code and enable MFA
mfaRoutes.post("/verify", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { code, secret } = body;

    if (!code || !secret) {
      return c.json({ error: "Code and secret are required" }, 400);
    }

    // Verify the code
    const validCode = await generateTOTP(secret);

    if (code !== validCode) {
      // Check previous and next time window for clock drift
      const prevCode = await generateTOTP(secret, Date.now() - 30000);
      const nextCode = await generateTOTP(secret, Date.now() + 30000);

      if (code !== prevCode && code !== nextCode) {
        return c.json({ error: "Invalid verification code" }, 400);
      }
    }

    // Generate backup codes
    const backupCodes = generateBackupCodes();

    // Save MFA settings
    await kv.set(`mfa:${user.id}`, {
      secret,
      enabled: true,
      backupCodes,
      enabledAt: new Date().toISOString(),
    });

    // Delete pending secret
    await kv.del(`mfa_pending:${user.id}`);

    // Update user profile
    const profile = await kv.get(`user:${user.id}`);
    if (profile) {
      profile.mfaEnabled = true;
      await kv.set(`user:${user.id}`, profile);
    }

    return c.json({ success: true, backupCodes });
  } catch (error) {
    console.error("Error verifying MFA:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Verify MFA during login
mfaRoutes.post("/login-verify", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, code } = body;

    if (!userId || !code) {
      return c.json({ error: "User ID and code are required" }, 400);
    }

    // Get MFA settings
    const mfaSettings = await kv.get(`mfa:${userId}`);
    if (!mfaSettings || !mfaSettings.enabled) {
      return c.json({ error: "MFA not enabled for this user" }, 400);
    }

    // Check if it's a backup code
    if (mfaSettings.backupCodes?.includes(code)) {
      // Remove used backup code
      mfaSettings.backupCodes = mfaSettings.backupCodes.filter((c: string) => c !== code);
      await kv.set(`mfa:${userId}`, mfaSettings);
      return c.json({ success: true, usedBackupCode: true });
    }

    // Verify TOTP code
    const validCode = await generateTOTP(mfaSettings.secret);
    const prevCode = await generateTOTP(mfaSettings.secret, Date.now() - 30000);
    const nextCode = await generateTOTP(mfaSettings.secret, Date.now() + 30000);

    if (code !== validCode && code !== prevCode && code !== nextCode) {
      return c.json({ error: "Invalid verification code" }, 400);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Error verifying MFA login:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Check if MFA is enabled
mfaRoutes.post("/check", async (c) => {
  try {
    const body = await c.req.json();
    const { userId } = body;

    if (!userId) {
      return c.json({ error: "User ID is required" }, 400);
    }

    const mfaSettings = await kv.get(`mfa:${userId}`);
    return c.json({ enabled: !!(mfaSettings && mfaSettings.enabled) });
  } catch (error) {
    console.error("Error checking MFA:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Disable MFA
mfaRoutes.post("/disable", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    await kv.del(`mfa:${user.id}`);

    // Update user profile
    const profile = await kv.get(`user:${user.id}`);
    if (profile) {
      profile.mfaEnabled = false;
      await kv.set(`user:${user.id}`, profile);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Error disabling MFA:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});
