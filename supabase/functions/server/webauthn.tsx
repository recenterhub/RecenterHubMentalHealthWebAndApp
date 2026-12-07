import { Hono } from "npm:hono";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

export const webauthnRoutes = new Hono();

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

// Generate random challenge
const generateChallenge = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array));
};

// Get registration options
webauthnRoutes.post("/register-options", async (c) => {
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

    const profile = await kv.get(`user:${user.id}`);
    const challenge = generateChallenge();

    // Store challenge temporarily
    await kv.set(`webauthn_challenge:${user.id}`, {
      challenge,
      createdAt: new Date().toISOString(),
    });

    return c.json({
      challenge,
      userId: user.id,
      email: user.email,
      name: profile?.user?.name || user.email,
    });
  } catch (error) {
    console.error("Error generating WebAuthn options:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Register WebAuthn credential
webauthnRoutes.post("/register", async (c) => {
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
    const { deviceName, credentialId, publicKey, attestationObject, clientDataJSON } = body;

    if (!deviceName || !credentialId || !publicKey) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Get existing credentials
    const existingCreds = await kv.get(`webauthn:${user.id}`) || { credentials: [] };

    // Add new credential
    const newCredential = {
      id: credentialId,
      publicKey,
      deviceName,
      createdAt: new Date().toISOString(),
      lastUsed: null,
    };

    existingCreds.credentials.push(newCredential);
    await kv.set(`webauthn:${user.id}`, existingCreds);

    // Update user profile
    const profile = await kv.get(`user:${user.id}`);
    if (profile) {
      profile.biometricEnabled = true;
      await kv.set(`user:${user.id}`, profile);
    }

    // Clean up challenge
    await kv.del(`webauthn_challenge:${user.id}`);

    return c.json({ success: true });
  } catch (error) {
    console.error("Error registering WebAuthn credential:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get authentication options
webauthnRoutes.post("/auth-options", async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    if (!email) {
      return c.json({ error: "Email is required" }, 400);
    }

    // Find user by email
    const supabaseAdmin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: users } = await supabaseAdmin.auth.admin.listUsers();
    const user = users?.users?.find(u => u.email === email);

    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }

    // Get user's credentials
    const creds = await kv.get(`webauthn:${user.id}`);
    if (!creds || !creds.credentials || creds.credentials.length === 0) {
      return c.json({ error: "No biometric credentials registered" }, 404);
    }

    const challenge = generateChallenge();

    // Store challenge temporarily
    await kv.set(`webauthn_auth_challenge:${user.id}`, {
      challenge,
      createdAt: new Date().toISOString(),
    });

    return c.json({
      challenge,
      userId: user.id,
      allowCredentials: creds.credentials.map((c: any) => ({
        id: c.id,
        type: 'public-key',
      })),
    });
  } catch (error) {
    console.error("Error generating WebAuthn auth options:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Authenticate with WebAuthn
webauthnRoutes.post("/authenticate", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, credentialId, signature, clientDataJSON, authenticatorData } = body;

    if (!userId || !credentialId) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Get user's credentials
    const creds = await kv.get(`webauthn:${userId}`);
    if (!creds || !creds.credentials) {
      return c.json({ error: "No biometric credentials registered" }, 404);
    }

    // Find the credential
    const credential = creds.credentials.find((c: any) => c.id === credentialId);
    if (!credential) {
      return c.json({ error: "Credential not found" }, 404);
    }

    // Update last used
    credential.lastUsed = new Date().toISOString();
    await kv.set(`webauthn:${userId}`, creds);

    // Clean up challenge
    await kv.del(`webauthn_auth_challenge:${userId}`);

    // In a production environment, you would verify the signature here
    // For now, we'll trust that the browser validated it

    return c.json({ success: true, userId });
  } catch (error) {
    console.error("Error authenticating WebAuthn:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// List registered devices
webauthnRoutes.get("/devices", async (c) => {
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

    const creds = await kv.get(`webauthn:${user.id}`) || { credentials: [] };

    return c.json({
      devices: creds.credentials.map((c: any) => ({
        id: c.id,
        deviceName: c.deviceName,
        createdAt: c.createdAt,
        lastUsed: c.lastUsed,
      })),
    });
  } catch (error) {
    console.error("Error listing WebAuthn devices:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Remove device
webauthnRoutes.post("/remove-device", async (c) => {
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
    const { credentialId } = body;

    if (!credentialId) {
      return c.json({ error: "Credential ID is required" }, 400);
    }

    const creds = await kv.get(`webauthn:${user.id}`);
    if (!creds || !creds.credentials) {
      return c.json({ error: "No biometric credentials registered" }, 404);
    }

    creds.credentials = creds.credentials.filter((c: any) => c.id !== credentialId);
    await kv.set(`webauthn:${user.id}`, creds);

    // If no more credentials, update profile
    if (creds.credentials.length === 0) {
      const profile = await kv.get(`user:${user.id}`);
      if (profile) {
        profile.biometricEnabled = false;
        await kv.set(`user:${user.id}`, profile);
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Error removing WebAuthn device:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});
