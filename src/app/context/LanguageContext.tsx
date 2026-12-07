import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "fr" | "ar" | "pt" | "sw";

interface LanguageInfo {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageInfo[] = [
  { code: "en", name: "English", nativeName: "English", flag: "EN", rtl: false },
  { code: "fr", name: "French", nativeName: "Français", flag: "FR", rtl: false },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "AR", rtl: true },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "PT", rtl: false },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flag: "SW", rtl: false },
];

type Translations = {
  nav: {
    homepage: string;
    dashboard: string;
    assessment: string;
    communities: string;
    resources: string;
    contacts: string;
    security: string;
    about: string;
    clinicianPortal: string;
    adminPortal: string;
    consentManagement: string;
    signOut: string;
  };
  common: {
    save: string;
    cancel: string;
    submit: string;
    loading: string;
    error: string;
    success: string;
    search: string;
    filter: string;
    viewAll: string;
    back: string;
    next: string;
    close: string;
    edit: string;
    delete: string;
    confirm: string;
    getStarted: string;
    learnMore: string;
  };
  dashboard: {
    title: string;
    wellnessInsights: string;
    moodTracking: string;
    recentActivity: string;
    weeklyProgress: string;
  };
  assessment: {
    title: string;
    subtitle: string;
    complete: string;
    update: string;
  };
  consent: {
    title: string;
    assessmentConsent: string;
    telehealthConsent: string;
    dataProcessing: string;
    iAgree: string;
    withdraw: string;
    consentRequired: string;
  };
  clinician: {
    portal: string;
    appointments: string;
    sessionNotes: string;
    assessmentHistory: string;
    patientRecords: string;
    scheduleAppointment: string;
    addNote: string;
  };
  admin: {
    portal: string;
    licenseVerification: string;
    contentManagement: string;
    communityModeration: string;
    analytics: string;
    approve: string;
    reject: string;
    pending: string;
  };
};

const translations: Record<Language, Translations> = {
  en: {
    nav: {
      homepage: "Homepage",
      dashboard: "Dashboard",
      assessment: "Assessment",
      communities: "Community",
      resources: "Resources",
      contacts: "Contacts",
      security: "Security Settings",
      about: "About RecenterHub",
      clinicianPortal: "Clinician Portal",
      adminPortal: "Admin Portal",
      consentManagement: "Consent Management",
      signOut: "Sign Out",
    },
    common: {
      save: "Save",
      cancel: "Cancel",
      submit: "Submit",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      search: "Search",
      filter: "Filter",
      viewAll: "View All",
      back: "Back",
      next: "Next",
      close: "Close",
      edit: "Edit",
      delete: "Delete",
      confirm: "Confirm",
      getStarted: "Get Started",
      learnMore: "Learn More",
    },
    dashboard: {
      title: "Your Wellness Dashboard",
      wellnessInsights: "Wellness Insights",
      moodTracking: "Mood Tracking",
      recentActivity: "Recent Activity",
      weeklyProgress: "Weekly Progress",
    },
    assessment: {
      title: "Mental Health Screening",
      subtitle: "Validated self-assessment tools",
      complete: "Complete Screening",
      update: "Update Screening",
    },
    consent: {
      title: "Consent Management",
      assessmentConsent: "Assessment Consent",
      telehealthConsent: "Telehealth Consent",
      dataProcessing: "Data Processing Consent",
      iAgree: "I Agree",
      withdraw: "Withdraw Consent",
      consentRequired: "Consent Required",
    },
    clinician: {
      portal: "Clinician Portal",
      appointments: "Appointments",
      sessionNotes: "Session Notes",
      assessmentHistory: "Assessment History",
      patientRecords: "Patient Records",
      scheduleAppointment: "Schedule Appointment",
      addNote: "Add Note",
    },
    admin: {
      portal: "Administrator Portal",
      licenseVerification: "License Verification",
      contentManagement: "Content Management",
      communityModeration: "Community Moderation",
      analytics: "Analytics",
      approve: "Approve",
      reject: "Reject",
      pending: "Pending",
    },
  },
  fr: {
    nav: {
      homepage: "Accueil",
      dashboard: "Tableau de bord",
      assessment: "Évaluation",
      communities: "Communauté",
      resources: "Ressources",
      contacts: "Contacts",
      security: "Paramètres de sécurité",
      about: "À propos de RecenterHub",
      clinicianPortal: "Portail clinicien",
      adminPortal: "Portail administrateur",
      consentManagement: "Gestion du consentement",
      signOut: "Déconnexion",
    },
    common: {
      save: "Enregistrer",
      cancel: "Annuler",
      submit: "Soumettre",
      loading: "Chargement...",
      error: "Erreur",
      success: "Succès",
      search: "Rechercher",
      filter: "Filtrer",
      viewAll: "Voir tout",
      back: "Retour",
      next: "Suivant",
      close: "Fermer",
      edit: "Modifier",
      delete: "Supprimer",
      confirm: "Confirmer",
      getStarted: "Commencer",
      learnMore: "En savoir plus",
    },
    dashboard: {
      title: "Votre tableau de bord bien-être",
      wellnessInsights: "Aperçus bien-être",
      moodTracking: "Suivi de l'humeur",
      recentActivity: "Activité récente",
      weeklyProgress: "Progrès hebdomadaire",
    },
    assessment: {
      title: "Dépistage en santé mentale",
      subtitle: "Outils d'auto-évaluation validés",
      complete: "Compléter le dépistage",
      update: "Mettre à jour le dépistage",
    },
    consent: {
      title: "Gestion du consentement",
      assessmentConsent: "Consentement à l'évaluation",
      telehealthConsent: "Consentement à la télésanté",
      dataProcessing: "Consentement au traitement des données",
      iAgree: "J'accepte",
      withdraw: "Retirer le consentement",
      consentRequired: "Consentement requis",
    },
    clinician: {
      portal: "Portail clinicien",
      appointments: "Rendez-vous",
      sessionNotes: "Notes de session",
      assessmentHistory: "Historique des évaluations",
      patientRecords: "Dossiers patients",
      scheduleAppointment: "Planifier un rendez-vous",
      addNote: "Ajouter une note",
    },
    admin: {
      portal: "Portail administrateur",
      licenseVerification: "Vérification des licences",
      contentManagement: "Gestion du contenu",
      communityModeration: "Modération de la communauté",
      analytics: "Analytique",
      approve: "Approuver",
      reject: "Rejeter",
      pending: "En attente",
    },
  },
  ar: {
    nav: {
      homepage: "الرئيسية",
      dashboard: "لوحة التحكم",
      assessment: "التقييم",
      communities: "المجتمع",
      resources: "الموارد",
      contacts: "جهات الاتصال",
      security: "إعدادات الأمان",
      about: "حول RecenterHub",
      clinicianPortal: "بوابة الأطباء",
      adminPortal: "بوابة المسؤول",
      consentManagement: "إدارة الموافقة",
      signOut: "تسجيل الخروج",
    },
    common: {
      save: "حفظ",
      cancel: "إلغاء",
      submit: "إرسال",
      loading: "جاري التحميل...",
      error: "خطأ",
      success: "نجاح",
      search: "بحث",
      filter: "تصفية",
      viewAll: "عرض الكل",
      back: "رجوع",
      next: "التالي",
      close: "إغلاق",
      edit: "تعديل",
      delete: "حذف",
      confirm: "تأكيد",
      getStarted: "ابدأ الآن",
      learnMore: "اعرف المزيد",
    },
    dashboard: {
      title: "لوحة تحكم العافية الخاصة بك",
      wellnessInsights: "رؤى العافية",
      moodTracking: "تتبع المزاج",
      recentActivity: "النشاط الأخير",
      weeklyProgress: "التقدم الأسبوعي",
    },
    assessment: {
      title: "الفحص النفسي",
      subtitle: "أدوات تقييم ذاتي معتمدة",
      complete: "إكمال الفحص",
      update: "تحديث الفحص",
    },
    consent: {
      title: "إدارة الموافقة",
      assessmentConsent: "موافقة التقييم",
      telehealthConsent: "موافقة الرعاية الصحية عن بُعد",
      dataProcessing: "موافقة معالجة البيانات",
      iAgree: "أوافق",
      withdraw: "سحب الموافقة",
      consentRequired: "الموافقة مطلوبة",
    },
    clinician: {
      portal: "بوابة الأطباء",
      appointments: "المواعيد",
      sessionNotes: "ملاحظات الجلسة",
      assessmentHistory: "سجل التقييمات",
      patientRecords: "سجلات المرضى",
      scheduleAppointment: "جدولة موعد",
      addNote: "إضافة ملاحظة",
    },
    admin: {
      portal: "بوابة المسؤول",
      licenseVerification: "التحقق من الترخيص",
      contentManagement: "إدارة المحتوى",
      communityModeration: "إدارة المجتمع",
      analytics: "التحليلات",
      approve: "موافقة",
      reject: "رفض",
      pending: "قيد الانتظار",
    },
  },
  pt: {
    nav: {
      homepage: "Início",
      dashboard: "Painel",
      assessment: "Avaliação",
      communities: "Comunidade",
      resources: "Recursos",
      contacts: "Contatos",
      security: "Configurações de segurança",
      about: "Sobre o RecenterHub",
      clinicianPortal: "Portal do Clínico",
      adminPortal: "Portal do Administrador",
      consentManagement: "Gestão de Consentimento",
      signOut: "Sair",
    },
    common: {
      save: "Guardar",
      cancel: "Cancelar",
      submit: "Enviar",
      loading: "A carregar...",
      error: "Erro",
      success: "Sucesso",
      search: "Pesquisar",
      filter: "Filtrar",
      viewAll: "Ver tudo",
      back: "Voltar",
      next: "Próximo",
      close: "Fechar",
      edit: "Editar",
      delete: "Eliminar",
      confirm: "Confirmar",
      getStarted: "Começar",
      learnMore: "Saber mais",
    },
    dashboard: {
      title: "O Seu Painel de Bem-Estar",
      wellnessInsights: "Perspetivas de Bem-Estar",
      moodTracking: "Monitorização do Humor",
      recentActivity: "Atividade Recente",
      weeklyProgress: "Progresso Semanal",
    },
    assessment: {
      title: "Rastreio de Saúde Mental",
      subtitle: "Ferramentas de autoavaliação validadas",
      complete: "Completar Rastreio",
      update: "Atualizar Rastreio",
    },
    consent: {
      title: "Gestão de Consentimento",
      assessmentConsent: "Consentimento de Avaliação",
      telehealthConsent: "Consentimento de Telessaúde",
      dataProcessing: "Consentimento de Tratamento de Dados",
      iAgree: "Concordo",
      withdraw: "Retirar Consentimento",
      consentRequired: "Consentimento Necessário",
    },
    clinician: {
      portal: "Portal do Clínico",
      appointments: "Consultas",
      sessionNotes: "Notas de Sessão",
      assessmentHistory: "Histórico de Avaliações",
      patientRecords: "Registos de Pacientes",
      scheduleAppointment: "Agendar Consulta",
      addNote: "Adicionar Nota",
    },
    admin: {
      portal: "Portal do Administrador",
      licenseVerification: "Verificação de Licença",
      contentManagement: "Gestão de Conteúdo",
      communityModeration: "Moderação da Comunidade",
      analytics: "Analítica",
      approve: "Aprovar",
      reject: "Rejeitar",
      pending: "Pendente",
    },
  },
  sw: {
    nav: {
      homepage: "Ukurasa wa Nyumbani",
      dashboard: "Dashibodi",
      assessment: "Tathmini",
      communities: "Jumuiya",
      resources: "Rasilimali",
      contacts: "Mawasiliano",
      security: "Mipangilio ya Usalama",
      about: "Kuhusu RecenterHub",
      clinicianPortal: "Lango la Daktari",
      adminPortal: "Lango la Msimamizi",
      consentManagement: "Usimamizi wa Idhini",
      signOut: "Toka",
    },
    common: {
      save: "Hifadhi",
      cancel: "Ghairi",
      submit: "Wasilisha",
      loading: "Inapakia...",
      error: "Hitilafu",
      success: "Mafanikio",
      search: "Tafuta",
      filter: "Chuja",
      viewAll: "Ona yote",
      back: "Rudi",
      next: "Ijayo",
      close: "Funga",
      edit: "Hariri",
      delete: "Futa",
      confirm: "Thibitisha",
      getStarted: "Anza",
      learnMore: "Jifunze Zaidi",
    },
    dashboard: {
      title: "Dashibodi Yako ya Ustawi",
      wellnessInsights: "Maarifa ya Ustawi",
      moodTracking: "Ufuatiliaji wa Hisia",
      recentActivity: "Shughuli za Hivi Karibuni",
      weeklyProgress: "Maendeleo ya Kila Wiki",
    },
    assessment: {
      title: "Uchunguzi wa Afya ya Akili",
      subtitle: "Zana za kujitathmini zilizothibitishwa",
      complete: "Kamilisha Uchunguzi",
      update: "Sasisha Uchunguzi",
    },
    consent: {
      title: "Usimamizi wa Idhini",
      assessmentConsent: "Idhini ya Tathmini",
      telehealthConsent: "Idhini ya Huduma za Afya za Mtandaoni",
      dataProcessing: "Idhini ya Usindikaji wa Data",
      iAgree: "Nakubali",
      withdraw: "Ondoa Idhini",
      consentRequired: "Idhini Inahitajika",
    },
    clinician: {
      portal: "Lango la Daktari",
      appointments: "Miadi",
      sessionNotes: "Maelezo ya Kikao",
      assessmentHistory: "Historia ya Tathmini",
      patientRecords: "Rekodi za Mgonjwa",
      scheduleAppointment: "Panga Miadi",
      addNote: "Ongeza Maelezo",
    },
    admin: {
      portal: "Lango la Msimamizi",
      licenseVerification: "Uthibitishaji wa Leseni",
      contentManagement: "Usimamizi wa Maudhui",
      communityModeration: "Usimamizi wa Jumuiya",
      analytics: "Uchanganuzi",
      approve: "Idhinisha",
      reject: "Kataa",
      pending: "Inasubiri",
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRTL: boolean;
  langInfo: LanguageInfo;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: translations.en,
  isRTL: false,
  langInfo: LANGUAGES[0],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("rcenter_language") as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("rcenter_language", lang);
    const info = LANGUAGES.find(l => l.code === lang)!;
    document.documentElement.dir = info.rtl ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    const info = LANGUAGES.find(l => l.code === language)!;
    document.documentElement.dir = info.rtl ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const langInfo = LANGUAGES.find(l => l.code === language)!;

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t: translations[language],
      isRTL: langInfo.rtl,
      langInfo,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, langInfo } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2 py-1.5 text-sm rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors"
        title="Change language"
      >
        <span className="text-base">{langInfo.flag}</span>
        {!compact && <span className="text-gray-700 font-medium hidden sm:inline">{langInfo.nativeName}</span>}
        <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-[160px]">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => { setLanguage(lang.code); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-emerald-50 transition-colors ${language === lang.code ? "bg-emerald-50 text-emerald-700 font-medium" : "text-gray-700"}`}
              >
                <span className="text-base">{lang.flag}</span>
                <span>{lang.nativeName}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
