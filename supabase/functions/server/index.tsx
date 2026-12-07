import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";
import { mfaRoutes } from "./mfa.tsx";
import { webauthnRoutes } from "./webauthn.tsx";

const app = new Hono();

// Create Supabase clients
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-6291effd/health", (c) => {
  return c.json({ status: "ok" });
});

// Check if user exists and reset password if needed
app.post("/make-server-6291effd/reset-account", async (c) => {
  try {
    const body = await c.req.json();
    const { email, newPassword } = body;

    console.log("Account reset request for:", email);

    if (!email || !newPassword) {
      return c.json({ error: "Email and new password are required" }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: "Password must be at least 6 characters" }, 400);
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Find user by email
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);

    if (!existingUser) {
      return c.json({ error: "No account found with this email address" }, 404);
    }

    console.log("User found, updating password for:", existingUser.id);

    // Update user password
    const { data: updateData, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      existingUser.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error("Password update error:", updateError);
      return c.json({ error: updateError.message }, 400);
    }

    console.log("Password updated successfully");

    return c.json({
      success: true,
      message: "Password has been reset. You can now sign in with your new password."
    });
  } catch (error) {
    console.error("Error during account reset:", error);
    return c.json({ error: error.message || "Internal server error during account reset" }, 500);
  }
});

// Sign up endpoint
app.post("/make-server-6291effd/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name, isProfessional, country, professionalDetails } = body;

    console.log("Signup request received:", { email, isProfessional, country });

    if (!email || !password || !name) {
      console.error("Signup validation failed: missing required fields");
      return c.json({ error: "Email, password, and name are required" }, 400);
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);

    if (existingUser) {
      console.log("User already exists, checking profile:", existingUser.id);

      // Check if profile exists in KV store
      const existingProfile = await kv.get(`user:${existingUser.id}`);

      if (!existingProfile) {
        // Profile missing, create it
        console.log("Profile missing, creating profile for existing user");
        const userProfile = {
          user: {
            id: existingUser.id,
            email,
            name,
            isProfessional: isProfessional || false,
            country: country || "Nigeria",
            professionalDetails: professionalDetails || null,
            createdAt: existingUser.created_at,
          },
          isPremium: false,
          premiumExpiry: null,
          assessmentResults: null,
        };

        await kv.set(`user:${existingUser.id}`, userProfile);
        console.log("Profile created for existing user");

        return c.json({
          success: true,
          userId: existingUser.id,
          message: "Account recovered. You can now sign in with your password."
        });
      }

      return c.json({
        error: "A user with this email address has already been registered. Please sign in instead."
      }, 400);
    }

    // Create new user — try admin API first, fall back to regular signUp
    // (admin.createUser can fail with a database error if a trigger on auth.users is broken)
    let createdUserId: string;

    const { data: adminData, error: adminError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true,
    });

    if (adminError) {
      console.warn("admin.createUser failed, falling back to signUp:", adminError.message);

      // Fallback: regular signUp then confirm via admin update
      const supabaseAnon = createClient(supabaseUrl, supabaseAnonKey);
      const { data: signUpData, error: signUpError } = await supabaseAnon.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });

      if (signUpError || !signUpData.user) {
        console.error("Fallback signUp also failed:", signUpError);
        return c.json({ error: signUpError?.message || "Failed to create account" }, 400);
      }

      // Auto-confirm email so the user can sign in immediately
      await supabaseAdmin.auth.admin.updateUserById(signUpData.user.id, {
        email_confirm: true,
      }).catch(e => console.warn("Could not auto-confirm email:", e.message));

      createdUserId = signUpData.user.id;
    } else {
      createdUserId = adminData.user.id;
    }

    console.log("User created successfully:", createdUserId);

    // Store user profile in KV store
    const userProfile = {
      user: {
        id: createdUserId,
        email,
        name,
        isProfessional: isProfessional || false,
        country: country || "Nigeria",
        professionalDetails: professionalDetails || null,
        createdAt: new Date().toISOString(),
      },
      isPremium: false,
      premiumExpiry: null,
      assessmentResults: null,
    };

    await kv.set(`user:${createdUserId}`, userProfile);
    console.log("User profile stored in KV store");

    return c.json({
      success: true,
      userId: createdUserId,
      message: "User created successfully"
    });
  } catch (error) {
    console.error("Error during signup:", error);
    return c.json({ error: error.message || "Internal server error during signup" }, 500);
  }
});

// Get user profile endpoint
app.get("/make-server-6291effd/profile", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];

    if (!accessToken) {
      console.error("Profile fetch error: No access token provided");
      return c.json({ error: "Unauthorized - No access token" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      console.error("Profile fetch error: Invalid access token", userError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    console.log("Fetching profile for user:", user.id);

    const profile = await kv.get(`user:${user.id}`);

    if (!profile) {
      console.error("Profile not found for user:", user.id);
      return c.json({ error: "Profile not found" }, 404);
    }

    return c.json(profile);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return c.json({ error: error.message || "Internal server error while fetching profile" }, 500);
  }
});

// Update user profile endpoint
app.post("/make-server-6291effd/profile", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      console.error("Profile update error: Invalid access token", userError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    console.log("Updating profile for user:", user.id);

    const profile = await kv.get(`user:${user.id}`);

    if (!profile) {
      console.error("Profile not found for user:", user.id);
      return c.json({ error: "Profile not found" }, 404);
    }

    // Store profileImage separately to keep main profile payload small
    if (body.profileImage !== undefined) {
      await kv.set(`profileImage:${user.id}`, { image: body.profileImage });
    }

    const allowedFields = ["name", "country"];
    const userUpdates: Record<string, any> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        userUpdates[field] = body[field];
      }
    }

    const updatedProfile = {
      ...profile,
      user: {
        ...(profile.user ?? {}),
        ...userUpdates,
      },
    };

    await kv.set(`user:${user.id}`, updatedProfile);
    console.log("Profile updated successfully for user:", user.id);

    return c.json({ success: true });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return c.json({ error: error.message || "Internal server error while updating profile" }, 500);
  }
});

// Get profile image endpoint (separate from main profile to avoid large payloads)
app.get("/make-server-6291effd/profile/image", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) return c.json({ error: "Unauthorized" }, 401);

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) return c.json({ error: "Unauthorized" }, 401);

    const data = await kv.get(`profileImage:${user.id}`);
    return c.json({ profileImage: data?.image || null });
  } catch (error) {
    console.error("Error fetching profile image:", error);
    return c.json({ error: error.message || "Internal server error" }, 500);
  }
});

// Save assessment endpoint
app.post("/make-server-6291effd/assessment", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];

    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      console.error("Assessment save error: Invalid access token", userError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const assessmentData = await c.req.json();
    console.log("Saving assessment for user:", user.id);

    const profile = await kv.get(`user:${user.id}`);

    if (!profile) {
      console.error("Profile not found for user:", user.id);
      return c.json({ error: "Profile not found" }, 404);
    }

    const updatedProfile = {
      ...profile,
      user: { ...(profile.user ?? {}) },
      assessment: {
        ...assessmentData,
        completedAt: new Date().toISOString(),
      },
    };

    await kv.set(`user:${user.id}`, updatedProfile);
    console.log("Assessment saved successfully for user:", user.id);

    return c.json({ success: true });
  } catch (error) {
    console.error("Error saving assessment:", error);
    return c.json({ error: error.message || "Internal server error while saving assessment" }, 500);
  }
});

// Create payment endpoint
app.post("/make-server-6291effd/create-payment", async (c) => {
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
    const { email, amount, currency, planType } = body;

    const paystackSecretKey = Deno.env.get("PAYSTACK_SECRET_KEY");

    if (!paystackSecretKey) {
      console.error("PAYSTACK_SECRET_KEY not configured");
      return c.json({ error: "Payment system not configured" }, 500);
    }

    console.log("Creating payment:", { email, amount, currency, planType });

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amount * 100,
        currency,
        metadata: {
          userId: user.id,
          planType,
        },
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Paystack initialization error:", result);
      return c.json({ error: result.message || "Payment initialization failed" }, 400);
    }

    console.log("Payment initialized successfully:", result.data.reference);

    return c.json({
      authorizationUrl: result.data.authorization_url,
      reference: result.data.reference,
    });
  } catch (error) {
    console.error("Error creating payment:", error);
    return c.json({ error: error.message || "Internal server error during payment creation" }, 500);
  }
});

// Verify payment endpoint
app.post("/make-server-6291effd/verify-payment", async (c) => {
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
    const { reference } = body;

    const paystackSecretKey = Deno.env.get("PAYSTACK_SECRET_KEY");

    if (!paystackSecretKey) {
      console.error("PAYSTACK_SECRET_KEY not configured");
      return c.json({ error: "Payment system not configured" }, 500);
    }

    console.log("Verifying payment:", reference);

    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Paystack verification error:", result);
      return c.json({ error: result.message || "Payment verification failed" }, 400);
    }

    console.log("Payment verified:", result.data.status);

    return c.json({
      status: result.data.status,
      amount: result.data.amount / 100,
      currency: result.data.currency,
      metadata: result.data.metadata,
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    return c.json({ error: error.message || "Internal server error during payment verification" }, 500);
  }
});

// Update premium status endpoint
app.post("/make-server-6291effd/update-premium-status", async (c) => {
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
    const { planType } = body;

    console.log("Updating premium status for user:", user.id, "Plan:", planType);

    const profile = await kv.get(`user:${user.id}`);

    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    const expiryMonths = planType === "monthly" ? 1 : 12;
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + expiryMonths);

    profile.isPremium = true;
    profile.premiumExpiry = expiryDate.toISOString();
    profile.planType = planType;

    await kv.set(`user:${user.id}`, profile);

    console.log("Premium status updated successfully");

    return c.json({
      success: true,
      premiumExpiry: profile.premiumExpiry
    });
  } catch (error) {
    console.error("Error updating premium status:", error);
    return c.json({ error: error.message || "Internal server error during premium update" }, 500);
  }
});

// Save mood entry
app.post("/make-server-6291effd/mood-entry", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) return c.json({ error: "Unauthorized" }, 401);

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) return c.json({ error: "Unauthorized" }, 401);

    const entry = await c.req.json();
    entry.id = crypto.randomUUID();

    const existing = await kv.get(`moodHistory:${user.id}`) as { entries: any[] } | null;
    const entries = existing?.entries ?? [];

    // Keep last 365 entries
    entries.unshift(entry);
    if (entries.length > 365) entries.pop();

    await kv.set(`moodHistory:${user.id}`, { entries });
    console.log("Mood entry saved for user:", user.id);
    return c.json({ success: true, id: entry.id });
  } catch (error) {
    console.error("Error saving mood entry:", error);
    return c.json({ error: error.message || "Internal server error" }, 500);
  }
});

// Get mood history
app.get("/make-server-6291effd/mood-history", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) return c.json({ error: "Unauthorized" }, 401);

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) return c.json({ error: "Unauthorized" }, 401);

    const data = await kv.get(`moodHistory:${user.id}`) as { entries: any[] } | null;
    return c.json({ entries: data?.entries ?? [] });
  } catch (error) {
    console.error("Error fetching mood history:", error);
    return c.json({ error: error.message || "Internal server error" }, 500);
  }
});

// Mount MFA routes
app.route("/make-server-6291effd/api/mfa", mfaRoutes);

// Mount WebAuthn routes
app.route("/make-server-6291effd/api/webauthn", webauthnRoutes);

// Suppress EPIPE errors that occur when the client disconnects mid-response.
// These happen inside Deno's respondWith after our handler returns, so a
// try/catch around app.fetch cannot reach them.
addEventListener("unhandledrejection", (event) => {
  const err = event.reason;
  if (err?.name === "Http" || err?.code === "EPIPE") {
    event.preventDefault();
  }
});

Deno.serve(app.fetch);