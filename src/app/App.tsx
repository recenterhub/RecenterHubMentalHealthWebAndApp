import React, { useState, useEffect } from "react";
import { Brain, Menu, X } from "lucide-react";
import { supabase } from "./utils/supabase/client";
import {
  projectId,
  publicAnonKey,
} from "./utils/supabase/info";
import { Homepage } from "./components/Homepage";
import { SignIn } from "./components/SignIn";
import { SignUp } from "./components/SignUp";
import { Dashboard } from "./components/Dashboard";
import { Assessment } from "./components/Assessment";
import { Resources } from "./components/Resources";
import { DailyExercises } from "./components/DailyExercises";
import { HealthCalculators } from "./components/HealthCalculators";
import { ProfessionalDirectory } from "./components/ProfessionalDirectory";
import { EmergencyContacts } from "./components/EmergencyContacts";
import { VideoCall } from "./components/VideoCall";
import { AIChatbot } from "./components/AIChatbot";
import { PaymentCallback } from "./components/PaymentCallback";
import { SecuritySettings } from "./components/SecuritySettings";
import { MFAVerify } from "./components/MFAVerify";
import { MoodTracker } from "./components/MoodTracker";
import { About } from "./components/About";
import { scheduleReminders, canNotify, DEFAULT_REMINDER_CONFIG } from "./utils/notifications";
import { ChevronDown, ChevronRight } from "lucide-react";
import { LanguageProvider, LanguageSelector, useLanguage } from "./context/LanguageContext";
import ProfessionalWorkspace from "./components/ProfessionalWorkspace";
import ProfessionalHome from "./components/ProfessionalHome";
import AdminPortal from "./components/AdminPortal";
import ConsentManagement from "./components/ConsentManagement";
import FHIRLayer from "./components/FHIRLayer";
import { Communities } from "./components/Communities";
import "../aws/amplifyConfig";

type View =
  | "homepage"
  | "signin"
  | "signup"
  | "dashboard"
  | "assessment"
  | "resources"
  | "resources-health"
  | "exercises"
  | "contacts"
  | "contacts-professionals"
  | "contacts-emergency"
  | "contacts-videocall"
  | "contacts-aichat"
  | "security"
  | "mood-tracker"
  | "community"
  | "about"
  | "payment-callback"
  | "clinician-portal"
  | "professional-home"
  | "admin-portal"
  | "consent-management"
  | "fhir-layer";

const ADMIN_EMAIL = "recenterhub@gmail.com";

function AppInner() {
  const { t, language, langInfo } = useLanguage();
  const [requestedView, setCurrentView] =
    useState<View>("homepage");
  const [session, setSession] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentCallback, setShowPaymentCallback] = useState(false);
  const [pendingMFAUser, setPendingMFAUser] = useState<any>(null);
  const [showMFAVerify, setShowMFAVerify] = useState(false);
  const [newProfessionalId, setNewProfessionalId] = useState<string | null>(null);
  const isProfessional = !!(userProfile?.user?.userType === "professional" || userProfile?.user?.isProfessional ||
    session?.user?.app_metadata?.verified_professional === true ||
    session?.user?.user_metadata?.isProfessional || session?.user?.user_metadata?.userType === "professional" ||
    (newProfessionalId && newProfessionalId === session?.user?.id));
  const currentView: View = isProfessional && !["professional-home", "clinician-portal", "resources-health", "security", "admin-portal", "fhir-layer"].includes(requestedView)
    ? "professional-home" : requestedView;
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    resources: false,
    contacts: false,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-expand sections when navigating to sub-items
  useEffect(() => {
    if (["resources-health", "resources", "exercises", "mood-tracker"].includes(currentView)) {
      setExpandedSections(prev => ({ ...prev, resources: true }));
    }
    if (currentView.startsWith("contacts-")) {
      setExpandedSections(prev => ({ ...prev, contacts: true }));
    }
  }, [currentView]);

  const navigate = (view: View) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const controller = new AbortController();

    // Check if returning from payment
    const urlParams = new URLSearchParams(window.location.search);
    const reference = urlParams.get('reference');

    if (reference) {
      setShowPaymentCallback(true);
    }

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (controller.signal.aborted) return;
      setSession(session);
      if (session) {
        const professional = await fetchUserProfile(session.access_token, controller.signal);
        if (controller.signal.aborted) return;
        if (!reference) setCurrentView("dashboard");
        // Reschedule reminders on load if permission already granted
        if (!professional && !session.user.user_metadata?.isProfessional && session.user.user_metadata?.userType !== "professional" && !session.user.app_metadata?.verified_professional && canNotify()) {
          try {
            const saved = localStorage.getItem('reminderConfig');
            scheduleReminders(saved ? JSON.parse(saved) : DEFAULT_REMINDER_CONFIG);
          } catch { scheduleReminders(DEFAULT_REMINDER_CONFIG); }
        }
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => { controller.abort(); subscription.unsubscribe(); };
  }, []);

  const fetchUserProfile = async (accessToken: string, signal?: AbortSignal) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/profile`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal,
        },
      );

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
        return data?.user?.userType === "professional" || data?.user?.isProfessional;
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error("Error fetching user profile:", error);
      }
    }
  };

  const handlePaymentSuccess = async () => {
    // Refresh user profile to get updated premium status
    if (session) {
      await fetchUserProfile(session.access_token);
    }
    setShowPaymentCallback(false);
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
    setCurrentView("dashboard");
  };

  const handlePaymentClose = () => {
    setShowPaymentCallback(false);
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
    setCurrentView("dashboard");
  };

  const handleSignIn = async (
    email: string,
    password: string,
    newProfessional = false,
  ): Promise<string | null> => {
    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (error) {
        if (error.code === "invalid_credentials" || /^invalid login credentials/i.test(error.message)) {
          return "Email or password is incorrect. Use the email you registered with, or select Forgot password.";
        }
        console.error("Sign in error:", error);
        return `Sign in failed: ${error.message}`;
      }

      if (data.session && data.user) {
        console.log("Sign in successful for user:", data.user.id);

        // Check if MFA is enabled for this user
        const mfaCheckResponse = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/api/mfa/check`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId: data.user.id }),
          }
        );

        if (mfaCheckResponse.ok) {
          const mfaData = await mfaCheckResponse.json();

          if (mfaData.enabled) {
            console.log("MFA is enabled, prompting for verification");
            setPendingMFAUser({ session: data.session, userId: data.user.id });
            setShowMFAVerify(true);
            return null;
          }
        }

        // No MFA or MFA check failed, proceed with login
        setSession(data.session);
        const professionalProfile = await fetchUserProfile(data.session.access_token);
        if (newProfessional) setNewProfessionalId(data.user.id);
        setCurrentView(newProfessional || professionalProfile || data.user.user_metadata?.isProfessional || data.user.user_metadata?.userType === "professional" ? "professional-home" : "dashboard");
      }

      return null;
    } catch (error) {
      console.error("Error during sign in:", error);
      return "An unexpected error occurred during sign in. Please try again.";
    }
  };

  const [registeredEmail, setRegisteredEmail] = useState("");
  const handleSignUp = async (userData: any) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(userData),
        },
      );

      const result = await response.json();
      if (!response.ok) {
        if (typeof result.error === "string" && /already (?:been )?registered/i.test(result.error)) {
          setRegisteredEmail(userData.email.trim());
          setCurrentView("signin");
        } else {
          console.error("Sign up error:", result.error);
          alert(`Sign up failed: ${result.error || "Unknown error"}\n\nPlease try again or contact support.`);
        }
        return;
      }

      console.log("Sign up successful:", result.message);

      // Check if account was recovered
      if (result.message?.includes("recovered")) {
        alert("Your account has been recovered!\n\nYou can now sign in with your password.");
        setCurrentView("signin");
        return;
      }

      // Auto sign in after successful new signup
      const signInError = await handleSignIn(userData.email, userData.password, userData.isProfessional);
      if (signInError) {
        alert(`Account created but sign in failed: ${signInError}\n\nPlease go to the sign in page and try signing in manually.`);
        setCurrentView("signin");
      }
    } catch (error) {
      console.error("Error during sign up:", error);
      alert(`An error occurred during sign up: ${error instanceof Error ? error.message : "Unknown error"}\n\nPlease try again.`);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
    setCurrentView("homepage"); // Redirect to homepage after sign out
  };

  const handleMFAVerified = async () => {
    if (pendingMFAUser) {
      setSession(pendingMFAUser.session);
      await fetchUserProfile(pendingMFAUser.session.access_token);
      setShowMFAVerify(false);
      setPendingMFAUser(null);
      setCurrentView("dashboard");
    }
  };

  const handleBiometricSuccess = async (biometricSession: any) => {
    setSession(biometricSession);
    await fetchUserProfile(biometricSession.access_token);
    setCurrentView("dashboard");
  };

  const handlePasswordReset = async (email: string, newPassword: string) => {
    try {
      console.log("Attempting password reset for:", email);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/reset-account`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, newPassword }),
        },
      );

      const result = await response.json();
      console.log("Password reset response:", result);

      if (!response.ok) {
        throw new Error(result.error || "Password reset failed. Please check your email and try again.");
      }

      console.log("Password reset successful");
    } catch (error) {
      console.error("Error during password reset:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            Loading RecenterHub...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {currentView === "homepage" ? (
          <Homepage
            onGetStarted={() => setCurrentView("signin")}
          />
        ) : currentView === "signin" ? (
          <SignIn
            existingAccountEmail={registeredEmail}
            onSignIn={handleSignIn}
            onBiometricSuccess={handleBiometricSuccess}
            onSwitchToSignUp={() => { setRegisteredEmail(""); setCurrentView("signup"); }}
            onPasswordReset={handlePasswordReset}
          />
        ) : (
          <SignUp
            onSignUp={handleSignUp}
            onSwitchToSignIn={() => setCurrentView("signin")}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-2 min-w-0">
              {/* Hamburger (mobile only) */}
              <button
                onClick={() => setMobileMenuOpen(o => !o)}
                className="md:hidden p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Brain className="text-white" size={18} />
              </div>
              <h1 className="text-base sm:text-lg font-bold text-gray-900 truncate">RecenterHub</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {!isProfessional && <div className="hidden lg:flex items-center gap-5">
                <a href="#services" className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors whitespace-nowrap">Services</a>
                <button onClick={() => navigate("contacts-professionals")} className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors whitespace-nowrap">Find a Therapist</button>
                <button onClick={() => navigate("about")} className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors">{t.nav.about}</button>
              </div>}
              <LanguageSelector compact />
              {!isProfessional && <button
                onClick={() => navigate("assessment")}
                className="hidden sm:block px-3 py-1.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap"
              >
                Get Started
              </button>}
              <span className="hidden sm:block text-sm text-gray-700 font-medium truncate max-w-[100px]">
                {userProfile?.user?.name || "User"}
              </span>
              <button
                onClick={handleSignOut}
                className="px-3 py-1.5 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-colors border border-gray-300 whitespace-nowrap"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-57px)] relative">
        {/* Mobile overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <nav className={`
          fixed top-[57px] left-0 bottom-0 z-40 w-72 bg-white border-r border-gray-200 overflow-y-auto transform transition-transform duration-300 ease-in-out
          md:sticky md:top-0 md:h-[calc(100vh-57px)] md:w-64 md:translate-x-0 md:z-auto md:flex-shrink-0
          ${mobileMenuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'}
        `}>
          <div className="p-4 space-y-1">
            {!isProfessional && <>
            <NavButton active={currentView === "homepage"} onClick={() => navigate("homepage")} icon="🏠" label={t.nav.homepage} />
            <NavButton active={currentView === "dashboard"} onClick={() => navigate("dashboard")} icon="📊" label={t.nav.dashboard} />
            <NavButton active={currentView === "assessment"} onClick={() => navigate("assessment")} icon="📋" label={t.nav.assessment} />
            <NavButton active={currentView === "community"} onClick={() => navigate("community")} icon="👥" label={t.nav.communities} />

            {/* Resources Section (includes Mood Tracker) */}
            <NavSection
              icon="📚"
              label={t.nav.resources}
              expanded={expandedSections.resources}
              onToggle={() => setExpandedSections(s => ({ ...s, resources: !s.resources }))}
              active={["resources", "resources-health", "exercises", "mood-tracker"].includes(currentView)}
            />
            {expandedSections.resources && (
              <div className="ml-4 space-y-1 border-l-2 border-emerald-100 pl-2">
                <NavSubButton active={currentView === "resources"} onClick={() => navigate("resources")} label="Mental Health Resources" />
                <NavSubButton active={currentView === "resources-health"} onClick={() => navigate("resources-health")} label="Health Calculators" />
                <NavSubButton active={currentView === "exercises"} onClick={() => navigate("exercises")} label="Daily Exercises" />
                <NavSubButton active={currentView === "mood-tracker"} onClick={() => navigate("mood-tracker")} label="Mood Tracker" />
              </div>
            )}

            <div className="my-2 border-t border-gray-200" />

            {/* Contacts Section */}
            <NavSection
              icon="📞"
              label={t.nav.contacts}
              expanded={expandedSections.contacts}
              onToggle={() => setExpandedSections(s => ({ ...s, contacts: !s.contacts }))}
              active={currentView.startsWith("contacts-")}
            />
            {expandedSections.contacts && (
              <div className="ml-4 space-y-1 border-l-2 border-purple-100 pl-2">
                <NavSubButton active={currentView === "contacts-emergency"} onClick={() => navigate("contacts-emergency")} label="Emergency Contacts" />
                <NavSubButton active={currentView === "contacts-videocall"} onClick={() => navigate("contacts-videocall")} label="Video Call" />
                <NavSubButton active={currentView === "contacts-aichat"} onClick={() => navigate("contacts-aichat")} label="AI Chatbot" />
              </div>
            )}

            <div className="my-2 border-t border-gray-200" />

            <NavButton active={currentView === "consent-management"} onClick={() => navigate("consent-management")} icon="📜" label={t.nav.consentManagement} />
            </>}

            {/* Clinician Portal — professionals only */}
            {isProfessional && (
              <>
                <NavButton active={currentView === "professional-home"} onClick={() => navigate("professional-home")} icon="🏠" label="Professional dashboard" />
                <NavButton active={currentView === "clinician-portal"} onClick={() => navigate("clinician-portal")} icon="🩺" label={t.nav.clinicianPortal} />
                <NavButton active={currentView === "resources-health"} onClick={() => navigate("resources-health")} icon="📊" label="Health calculators" />
              </>
            )}

            {/* Admin Portal & FHIR — owner only */}
            {session?.user?.email === ADMIN_EMAIL && (
              <>
                <div className="my-2 border-t border-gray-200" />
                <NavButton active={currentView === "admin-portal"} onClick={() => navigate("admin-portal")} icon="⚙️" label={t.nav.adminPortal} />
                <NavButton active={currentView === "fhir-layer"} onClick={() => navigate("fhir-layer")} icon="🏥" label="FHIR Integration" />
              </>
            )}
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {currentView === "homepage" && (
            <Homepage onGetStarted={() => navigate("dashboard")} isSignedIn={true} />
          )}
          {currentView === "dashboard" && (
            <Dashboard
              userProfile={userProfile}
              session={session}
              onNavigate={(v: string) => navigate(v as View)}
            />
          )}
          {currentView === "assessment" && (
            <Assessment
              session={session}
              onComplete={() => {
                fetchUserProfile(session.access_token);
                navigate("dashboard");
              }}
            />
          )}
          {currentView === "mood-tracker" && (
            <MoodTracker session={session} onNavigate={(v: string) => navigate(v as View)} />
          )}
          {currentView === "community" && (
            <Communities session={session} userProfile={userProfile} />
          )}
          {currentView === "resources" && (
            <Resources userProfile={userProfile} />
          )}
          {currentView === "resources-health" && (
            <HealthCalculators session={session} />
          )}
          {currentView === "exercises" && <DailyExercises />}
          {currentView === "contacts-professionals" && (
            <ProfessionalDirectory session={session} />
          )}
          {currentView === "contacts-emergency" && <EmergencyContacts />}
          {currentView === "contacts-videocall" && <VideoCall session={session} />}
          {currentView === "contacts-aichat" && <AIChatbot session={session} />}
          {currentView === "security" && <SecuritySettings session={session} />}
          {currentView === "about" && <About />}
          {currentView === "consent-management" && <ConsentManagement />}
          {currentView === "clinician-portal" && isProfessional && <ProfessionalWorkspace key={session.user.id} onExit={handleSignOut} />}
          {currentView === "professional-home" && isProfessional && <ProfessionalHome key={session.user.id} userId={session.user.id} name={userProfile?.user?.name || session.user.user_metadata?.name} email={session.user.email} credentials={userProfile?.user?.professionalDetails} verified={session.user.app_metadata?.verified_professional === true} onClinical={() => navigate("clinician-portal")} onCalculators={() => navigate("resources-health")} />}
          {session?.user?.email === ADMIN_EMAIL && currentView === "admin-portal" && <AdminPortal />}
          {session?.user?.email === ADMIN_EMAIL && currentView === "fhir-layer" && <FHIRLayer />}

          {/* Legal Disclaimer Footer */}
          <footer className="mt-12 pt-8 border-t border-gray-200">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Legal Disclaimer</h3>
              <p className="text-xs text-gray-700 leading-relaxed">
                RecenterHub provides mental health screening tools, educational resources, and access to licensed professionals. 
                The assessments on this platform are not intended to diagnose medical conditions. Professional consultations do 
                not replace emergency medical care. Users experiencing a mental health crisis should contact local emergency 
                services immediately.
              </p>
            </div>
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-600 mb-2">
                Reach out:{" "}
                <a href="mailto:recenterhub@gmail.com" className="text-emerald-700 hover:underline">
                  recenterhub@gmail.com
                </a>
                {" · "}
                <a href="mailto:info@recenterhub.com" className="text-emerald-700 hover:underline">
                  info@recenterhub.com
                </a>
              </p>
              <p className="text-xs text-gray-500">© 2026 RecenterHub. All rights reserved.</p>
            </div>
          </footer>
        </main>
      </div>

      {/* Payment Callback Modal */}
      {showPaymentCallback && (
        <PaymentCallback
          session={session}
          onSuccess={handlePaymentSuccess}
          onClose={handlePaymentClose}
        />
      )}

      {/* MFA Verification Modal */}
      {showMFAVerify && pendingMFAUser && (
        <MFAVerify
          userId={pendingMFAUser.userId}
          onVerified={handleMFAVerified}
          onCancel={() => {
            setShowMFAVerify(false);
            setPendingMFAUser(null);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        active
          ? "bg-emerald-50 text-emerald-700 font-medium"
          : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="text-sm">{label}</span>
    </button>
  );
}

function NavSection({
  icon,
  label,
  expanded,
  onToggle,
  active,
}: {
  icon: string;
  label: string;
  expanded: boolean;
  onToggle: () => void;
  active: boolean;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
        active
          ? "bg-emerald-50 text-emerald-700 font-medium"
          : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      <div className="flex items-center space-x-3">
        <span className="text-xl">{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      {expanded ? (
        <ChevronDown className="w-4 h-4" />
      ) : (
        <ChevronRight className="w-4 h-4" />
      )}
    </button>
  );
}

function NavSubButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center px-4 py-2 rounded-lg transition-colors text-sm ${
        active
          ? "bg-emerald-50 text-emerald-700 font-medium"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <span className="ml-2">{label}</span>
    </button>
  );
}
