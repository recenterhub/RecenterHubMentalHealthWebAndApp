import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Sign up route - handles both users and professionals
app.post('/make-server-6291effd/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name, userType, professionalData } = body;

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, userType },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (authError) {
      console.error('Error creating user in signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    const userId = authData.user.id;

    // Store user profile
    const userProfile = {
      id: userId,
      email,
      name,
      userType,
      country: 'Nigeria',
      isPremium: false,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${userId}`, userProfile);

    // If professional, store additional data
    if (userType === 'professional' && professionalData) {
      const professionalProfile = {
        userId,
        ...professionalData,
        country: 'Nigeria',
        verified: false, // Needs admin verification in real app
        createdAt: new Date().toISOString(),
      };
      await kv.set(`professional:${userId}`, professionalProfile);
    }

    return c.json({ success: true, userId });
  } catch (error) {
    console.error('Error in signup route:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get user profile
app.get('/make-server-6291effd/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);
    const professionalProfile = await kv.get(`professional:${user.id}`);
    const assessmentResults = await kv.get(`assessment:${user.id}`);

    return c.json({ 
      user: userProfile, 
      professional: professionalProfile,
      assessment: assessmentResults
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get user profile (alternative endpoint for premium checks)
app.get('/make-server-6291effd/user-profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userProfile = await kv.get(`user:${user.id}`);

    return c.json({ user: userProfile });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Update user profile
app.post('/make-server-6291effd/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user.id}`) || {};
    
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      id: user.id,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.error('Error updating profile:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Save assessment results
app.post('/make-server-6291effd/assessment', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const assessmentData = await c.req.json();
    
    const assessment = {
      userId: user.id,
      ...assessmentData,
      completedAt: new Date().toISOString(),
    };

    await kv.set(`assessment:${user.id}`, assessment);

    return c.json({ success: true, assessment });
  } catch (error) {
    console.error('Error saving assessment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get assessment results
app.get('/make-server-6291effd/assessment', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const assessment = await kv.get(`assessment:${user.id}`);

    return c.json({ assessment });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get all professionals
app.get('/make-server-6291effd/professionals', async (c) => {
  try {
    const expertise = c.req.query('expertise');

    const professionals = await kv.getByPrefix('professional:');
    
    let filteredProfessionals = professionals.map(p => p.value).filter(p => p.country === 'Nigeria');

    if (expertise) {
      filteredProfessionals = filteredProfessionals.filter(p => 
        p.expertise?.toLowerCase().includes(expertise.toLowerCase())
      );
    }

    // Get user info for each professional
    const professionalsWithInfo = await Promise.all(
      filteredProfessionals.map(async (prof) => {
        const userInfo = await kv.get(`user:${prof.userId}`);
        return {
          ...prof,
          name: userInfo?.name,
          email: userInfo?.email,
        };
      })
    );

    return c.json({ professionals: professionalsWithInfo });
  } catch (error) {
    console.error('Error fetching professionals:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Book a professional
app.post('/make-server-6291effd/book-professional', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { professionalId, date, time, notes } = await c.req.json();

    const booking = {
      id: crypto.randomUUID(),
      userId: user.id,
      professionalId,
      date,
      time,
      notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`booking:${booking.id}`, booking);

    return c.json({ success: true, booking });
  } catch (error) {
    console.error('Error booking professional:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get Nigeria community members
app.get('/make-server-6291effd/community/:country', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const communityType = c.req.query('type') || 'general'; // general or professional

    const members = await kv.get(`community:Nigeria:${communityType}`) || [];

    return c.json({ members });
  } catch (error) {
    console.error('Error fetching community:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Join community
app.post('/make-server-6291effd/community/join', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { communityType } = await c.req.json();

    const userProfile = await kv.get(`user:${user.id}`);
    const key = `community:Nigeria:${communityType}`;
    const members = await kv.get(key) || [];

    // Check if user already joined
    if (members.some((m: any) => m.userId === user.id)) {
      return c.json({ message: 'Already a member' });
    }

    members.push({
      userId: user.id,
      name: userProfile?.name,
      joinedAt: new Date().toISOString(),
      isPaid: false,
    });

    await kv.set(key, members);

    return c.json({ success: true, members });
  } catch (error) {
    console.error('Error joining community:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get Nigeria emergency contacts
app.get('/make-server-6291effd/emergency-contacts/:country', async (c) => {
  try {
    // RecenterHub currently supports Nigeria only.
    const emergencyContacts: Record<string, any> = {
      'Nigeria': [
        { name: 'Mental Health Foundation Nigeria', phone: '+234-1-270-1323', description: '24/7 Mental Health Crisis Line' },
        { name: 'Suicide Prevention Helpline', phone: '+234-806-210-6493', description: 'Free counseling and support' },
      ],
    };

    const contacts = emergencyContacts.Nigeria;

    return c.json({ country: 'Nigeria', contacts });
  } catch (error) {
    console.error('Error fetching emergency contacts:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Health tracking - save health metrics
app.post('/make-server-6291effd/health-metrics', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const metrics = await c.req.json();
    
    const healthData = {
      userId: user.id,
      ...metrics,
      recordedAt: new Date().toISOString(),
    };

    // Get existing health records
    const existingRecords = await kv.get(`health:${user.id}`) || [];
    existingRecords.push(healthData);

    await kv.set(`health:${user.id}`, existingRecords);

    return c.json({ success: true, healthData });
  } catch (error) {
    console.error('Error saving health metrics:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get health metrics history
app.get('/make-server-6291effd/health-metrics', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const healthRecords = await kv.get(`health:${user.id}`) || [];

    return c.json({ records: healthRecords });
  } catch (error) {
    console.error('Error fetching health metrics:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Upgrade to premium
app.post('/make-server-6291effd/upgrade-premium', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { plan } = await c.req.json();

    const currentProfile = await kv.get(`user:${user.id}`) || {};
    
    const updatedProfile = {
      ...currentProfile,
      isPremium: true,
      premiumPlan: plan,
      premiumStartDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    // Store payment record
    const payment = {
      id: crypto.randomUUID(),
      userId: user.id,
      plan,
      amount: plan === 'monthly' ? 29.99 : 299.99,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`payment:${payment.id}`, payment);

    return c.json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.error('Error upgrading to premium:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Paystack payment initialization
app.post('/make-server-6291effd/initialize-payment', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { plan } = await c.req.json();
    const currency = 'NGN';
    const country = 'Nigeria';

    // Get user profile for email
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (!userProfile?.email) {
      return c.json({ error: 'User email not found' }, 400);
    }

    // Nigeria-only pricing in naira.
    const pricing: Record<string, { monthly: number; yearly: number }> = {
      NGN: { monthly: 15000, yearly: 150000 },
    };

    const amount = pricing.NGN[plan];
    
    // Amount in kobo/cents (Paystack requires amount in smallest currency unit)
    const amountInKobo = amount * 100;

    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    
    if (!paystackSecretKey) {
      console.error('PAYSTACK_SECRET_KEY not configured');
      return c.json({ error: 'Payment service not configured' }, 500);
    }

    // Validate key format
    if (!paystackSecretKey.startsWith('sk_test_') && !paystackSecretKey.startsWith('sk_live_')) {
      console.error('Invalid Paystack key format. Key should start with sk_test_ or sk_live_');
      return c.json({ 
        error: 'Invalid Paystack key format. Please check your PAYSTACK_SECRET_KEY environment variable.',
        hint: 'Secret key should start with sk_test_ (for testing) or sk_live_ (for production)'
      }, 500);
    }

    console.log('Initializing payment with Paystack for user:', user.id, 'Currency:', currency, 'Amount:', amountInKobo);

    // Initialize Paystack transaction
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: userProfile.email,
        amount: amountInKobo,
        currency: currency,
        reference: `premium_${user.id}_${Date.now()}`,
        metadata: {
          userId: user.id,
          plan: plan,
          country: country,
          custom_fields: [
            {
              display_name: "Plan Type",
              variable_name: "plan_type",
              value: plan === 'monthly' ? 'Monthly Premium' : 'Yearly Premium'
            }
          ]
        },
        callback_url: `${c.req.header('origin') || ''}/payment-callback`,
      }),
    });

    const paystackData = await paystackResponse.json();
    
    console.log('Paystack response status:', paystackResponse.status);
    console.log('Paystack response data:', JSON.stringify(paystackData));

    if (!paystackResponse.ok || !paystackData.status) {
      console.error('Paystack initialization error:', paystackData);
      return c.json({ error: paystackData.message || 'Failed to initialize payment' }, 400);
    }

    // Store pending payment record
    const paymentRecord = {
      id: paystackData.data.reference,
      userId: user.id,
      plan: plan,
      amount: amount,
      currency: currency,
      country: country,
      status: 'pending',
      paystackReference: paystackData.data.reference,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`payment:${paystackData.data.reference}`, paymentRecord);

    return c.json({ 
      success: true, 
      authorization_url: paystackData.data.authorization_url,
      access_code: paystackData.data.access_code,
      reference: paystackData.data.reference
    });
  } catch (error) {
    console.error('Error initializing payment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Verify Paystack payment
app.post('/make-server-6291effd/verify-payment', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { reference } = await c.req.json();

    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    
    if (!paystackSecretKey) {
      return c.json({ error: 'Payment service not configured' }, 500);
    }

    // Verify transaction with Paystack
    const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
      },
    });

    const verifyData = await verifyResponse.json();

    if (!verifyResponse.ok || !verifyData.status) {
      console.error('Paystack verification error:', verifyData);
      return c.json({ error: 'Payment verification failed' }, 400);
    }

    const transactionData = verifyData.data;

    // Check if payment was successful
    if (transactionData.status !== 'success') {
      return c.json({ error: 'Payment not successful', status: transactionData.status }, 400);
    }

    // Get payment record
    const paymentRecord = await kv.get(`payment:${reference}`);
    
    if (!paymentRecord || paymentRecord.userId !== user.id) {
      return c.json({ error: 'Invalid payment reference' }, 400);
    }

    // Update payment record
    const updatedPaymentRecord = {
      ...paymentRecord,
      status: 'completed',
      verifiedAt: new Date().toISOString(),
      paystackData: transactionData,
    };

    await kv.set(`payment:${reference}`, updatedPaymentRecord);

    // Upgrade user to premium
    const currentProfile = await kv.get(`user:${user.id}`) || {};
    
    const updatedProfile = {
      ...currentProfile,
      isPremium: true,
      premiumPlan: paymentRecord.plan,
      premiumCurrency: paymentRecord.currency,
      premiumCountry: paymentRecord.country,
      premiumStartDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ 
      success: true, 
      profile: updatedProfile,
      payment: updatedPaymentRecord
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get payment history
app.get('/make-server-6291effd/payment-history', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get all payment records for the user
    const allPayments = await kv.getByPrefix('payment:');
    const userPayments = allPayments
      .map(p => p.value)
      .filter(p => p.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ payments: userPayments });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Chatbot routes
app.get('/make-server-6291effd/chatbot-history', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get chat history for the user
    const chatKey = `chatbot:${user.id}`;
    const chatData = await kv.get(chatKey);
    
    if (!chatData) {
      return c.json({ messages: [], todayCount: 0 });
    }

    // Count messages from today
    const today = new Date().toISOString().split('T')[0];
    const todayCount = chatData.messages?.filter((m: any) => 
      m.timestamp && m.timestamp.startsWith(today) && m.role === 'user'
    ).length || 0;

    return c.json({ 
      messages: chatData.messages || [], 
      todayCount 
    });
  } catch (error) {
    console.error('Error fetching chatbot history:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-6291effd/chatbot-message', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { message, role } = await c.req.json();
    
    const chatKey = `chatbot:${user.id}`;
    const chatData = await kv.get(chatKey) || { messages: [] };
    
    const newMessage = {
      id: crypto.randomUUID(),
      role,
      content: message,
      timestamp: new Date().toISOString(),
    };

    chatData.messages = [...(chatData.messages || []), newMessage];
    
    // Keep only last 100 messages
    if (chatData.messages.length > 100) {
      chatData.messages = chatData.messages.slice(-100);
    }

    await kv.set(chatKey, chatData);

    return c.json({ success: true, message: newMessage });
  } catch (error) {
    console.error('Error saving chatbot message:', error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
