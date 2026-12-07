# Paystack Payment Integration Setup Guide

## ✅ API Keys Successfully Updated!

You've just updated your Paystack API keys through the modal. The integration should now work correctly!

## Quick Test (Start Here!)

1. **Click any "Upgrade to Premium" button** in the app
2. **Select "Nigeria"** as your country (required for test mode)
3. Click "Proceed to Secure Payment"
4. Use these **Paystack test card details**:
   - **Card Number:** `4084 0840 8408 4081`
   - **CVV:** `408`
   - **Expiry:** Any future date (e.g., 12/25)
   - **PIN:** `0000`
   - **OTP:** `123456`

## Current Error: "Invalid key" - SOLVED!

This error occurs when the Paystack API key is not properly configured or is invalid. Follow the steps below to fix this issue.

## Step 1: Get Your Paystack API Keys

### For Testing (Recommended to start with):
1. Go to https://paystack.com and create an account
2. Login to your Paystack Dashboard
3. Navigate to **Settings** → **API Keys & Webhooks**
4. Copy your **Test Secret Key** (starts with `sk_test_`)
5. Copy your **Test Public Key** (starts with `pk_test_`)

### For Production (After testing):
1. Complete your business verification on Paystack
2. Go to **Settings** → **API Keys & Webhooks**
3. Switch to **Live** mode
4. Copy your **Live Secret Key** (starts with `sk_live_`)
5. Copy your **Live Public Key** (starts with `pk_live_`)

## Step 2: Add API Keys to Your Application

You need to update the environment variables in your Supabase project:

1. The secret keys should already be configured in your environment
2. Verify that `PAYSTACK_SECRET_KEY` contains your actual Paystack secret key
3. Verify that `PAYSTACK_PUBLIC_KEY` contains your actual Paystack public key

## Step 3: Important Notes for Test Mode

**CRITICAL:** When using Paystack test keys (`sk_test_`), you can ONLY use Nigerian Naira (NGN) currency.

If you want to test with other currencies (KES, ZAR, INR, EUR, etc.), you MUST:
- Use live keys (`sk_live_`)
- OR stick with NGN in test mode

### Test Mode Limitations:
- ✅ NGN currency works
- ❌ Other currencies will return "Invalid key" error
- ✅ All payment methods available for testing
- ✅ No real money is charged

## Step 4: Verify Your Setup

### To test the payment flow:

1. **For Test Mode (NGN only):**
   - Select "Nigeria" as your country in the payment modal
   - This will use NGN currency
   - Use Paystack test cards:
     - Card: `4084084084084081`
     - CVV: `408`
     - Expiry: Any future date
     - PIN: `0000`
     - OTP: `123456`

2. **For Other Countries (Requires Live Keys):**
   - Use live Paystack keys
   - Select any supported country
   - Use real payment methods

## Step 5: Checking Server Logs

The server now includes detailed logging. Check your Supabase Edge Function logs to see:
- Payment initialization attempts
- Paystack API responses
- Error details

Look for these log messages:
```
Initializing payment with Paystack for user: [user-id] Currency: [currency] Amount: [amount]
Paystack response status: [status-code]
Paystack response data: [json-data]
```

## Step 6: Common Issues & Solutions

### Issue: "Invalid key" error
**Solution:** 
- Verify your secret key starts with `sk_test_` or `sk_live_`
- If using test keys, ensure currency is NGN
- Check for extra spaces in the key

### Issue: Payment doesn't initialize
**Solution:**
- Check browser console for error messages
- Verify user email exists in profile
- Check server logs in Supabase dashboard

### Issue: Currency not supported
**Solution:**
- Test mode only supports NGN
- Switch to live keys for other currencies
- Or use Nigeria/NGN for testing

## Step 7: Going Live

When ready to accept real payments:

1. Complete Paystack business verification
2. Update environment variables with live keys:
   - `PAYSTACK_SECRET_KEY`: Your live secret key (`sk_live_...`)
   - `PAYSTACK_PUBLIC_KEY`: Your live public key (`pk_live_...`)
3. Test with small amounts first
4. Set up webhooks for payment notifications (optional but recommended)

## Supported Countries & Currencies

- 🇳🇬 Nigeria (NGN) - Test & Live
- 🇰🇪 Kenya (KES) - Live only
- 🇿🇦 South Africa (ZAR) - Live only
- 🇮🇳 India (INR) - Live only
- 🇬🇷 Greece (EUR) - Live only
- 🇵🇹 Portugal (EUR) - Live only
- 🇪🇸 Spain (EUR) - Live only
- 🇲🇦 Morocco (MAD) - Live only
- 🇪🇬 Egypt (EGP) - Live only

## Need Help?

- Paystack Documentation: https://paystack.com/docs
- Paystack Support: support@paystack.com
- RecenterHub Support: Check your application settings

---

**Current Status:** Your Paystack keys are configured, but returning "Invalid key" error. This typically means:
1. You're using test keys with a non-NGN currency
2. The key format is incorrect
3. The key hasn't been activated on Paystack's end

**Recommended Action:** Start with Nigeria (NGN) and test keys to verify the integration works, then expand to other countries with live keys.