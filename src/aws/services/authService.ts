/**
 * AWS Cognito Authentication Service
 * Wraps Amplify v6 auth functions with error handling and typed responses.
 * When AWS is not configured, all operations return graceful mock responses.
 */
import { isAWSConfigured } from "../amplifyConfig";

export interface CognitoUser {
  userId: string;
  email: string;
  name: string;
  groups: string[];
  emailVerified: boolean;
}

export interface AuthResult {
  success: boolean;
  user?: CognitoUser;
  error?: string;
  requiresMFA?: boolean;
  nextStep?: string;
}

async function getAmplifyAuth() {
  const { signIn, signOut, signUp, confirmSignUp, getCurrentUser, fetchAuthSession, fetchUserAttributes, resetPassword, confirmResetPassword } = await import("aws-amplify/auth");
  return { signIn, signOut, signUp, confirmSignUp, getCurrentUser, fetchAuthSession, fetchUserAttributes, resetPassword, confirmResetPassword };
}

export async function cognitoSignUp(email: string, password: string, name: string): Promise<AuthResult> {
  if (!isAWSConfigured()) return { success: false, error: "AWS Cognito is not configured. Add VITE_AWS_USER_POOL_ID and VITE_AWS_USER_POOL_WEB_CLIENT_ID to your environment variables." };
  try {
    const { signUp } = await getAmplifyAuth();
    const result = await signUp({
      username: email,
      password,
      options: {
        userAttributes: { email, name },
        autoSignIn: true,
      },
    });
    return {
      success: true,
      nextStep: result.nextStep?.signUpStep,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Sign-up failed" };
  }
}

export async function cognitoSignIn(email: string, password: string): Promise<AuthResult> {
  if (!isAWSConfigured()) return { success: false, error: "AWS Cognito is not configured." };
  try {
    const { signIn } = await getAmplifyAuth();
    const result = await signIn({ username: email, password });
    if (result.isSignedIn) {
      const user = await getCurrentCognitoUser();
      return { success: true, user: user || undefined };
    }
    return { success: false, nextStep: result.nextStep?.signInStep, requiresMFA: result.nextStep?.signInStep?.includes("MFA") };
  } catch (err: any) {
    return { success: false, error: err.message || "Sign-in failed" };
  }
}

export async function cognitoSignOut(): Promise<void> {
  if (!isAWSConfigured()) return;
  try {
    const { signOut } = await getAmplifyAuth();
    await signOut();
  } catch (err) {
    console.error("Cognito sign-out error:", err);
  }
}

export async function getCurrentCognitoUser(): Promise<CognitoUser | null> {
  if (!isAWSConfigured()) return null;
  try {
    const { getCurrentUser, fetchUserAttributes, fetchAuthSession } = await getAmplifyAuth();
    const [{ userId, username }, attributes, session] = await Promise.all([
      getCurrentUser(),
      fetchUserAttributes(),
      fetchAuthSession(),
    ]);
    const groups = (session.tokens?.idToken?.payload?.["cognito:groups"] as string[]) || [];
    return {
      userId,
      email: attributes.email || username,
      name: attributes.name || username,
      emailVerified: attributes.email_verified === "true",
      groups,
    };
  } catch {
    return null;
  }
}

export async function cognitoResetPassword(email: string): Promise<AuthResult> {
  if (!isAWSConfigured()) return { success: false, error: "AWS Cognito is not configured." };
  try {
    const { resetPassword } = await getAmplifyAuth();
    await resetPassword({ username: email });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function confirmCognitoResetPassword(email: string, code: string, newPassword: string): Promise<AuthResult> {
  if (!isAWSConfigured()) return { success: false, error: "AWS Cognito is not configured." };
  try {
    const { confirmResetPassword } = await getAmplifyAuth();
    await confirmResetPassword({ username: email, confirmationCode: code, newPassword });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
