import React, { useState } from 'react';
import {
  Heart, Shield, BookOpen, Users, Star, Lock, ExternalLink,
  CheckCircle, Brain, Lightbulb, Globe, Award, ChevronDown, ChevronUp,
  Mail, FileText, AlertTriangle,
} from 'lucide-react';

export function About() {
  const [expandedStudy, setExpandedStudy] = useState<number | null>(null);

  const coreValues = [
    { icon: <Globe className="w-6 h-6" />, title: "Equitable Access", desc: "Mental health support should reach everyone — regardless of geography, income, or social background.", color: "emerald" },
    { icon: <Heart className="w-6 h-6" />, title: "Compassionate Care", desc: "Every interaction on RecenterHub is guided by empathy, dignity, and respect for the whole person.", color: "rose" },
    { icon: <BookOpen className="w-6 h-6" />, title: "Evidence-Based Practice", desc: "We anchor every tool and recommendation in peer-reviewed clinical research and validated methodologies.", color: "indigo" },
    { icon: <Lock className="w-6 h-6" />, title: "Privacy & Integrity", desc: "User data is encrypted, never sold, and always handled with the highest ethical standards.", color: "purple" },
    { icon: <Users className="w-6 h-6" />, title: "Community & Belonging", desc: "Recovery and wellbeing thrive in connection. We build spaces where no one walks the journey alone.", color: "teal" },
    { icon: <Lightbulb className="w-6 h-6" />, title: "Stigma-Free Honesty", desc: "We speak openly about mental health because silence costs lives. Education is a form of care.", color: "amber" },
  ];

  const methodologies = [
    {
      acronym: "CBT",
      name: "Cognitive Behavioural Therapy",
      color: "indigo",
      desc: "The most extensively researched psychological therapy, CBT works by identifying and restructuring negative thought patterns and behaviours. Effective for depression, anxiety, PTSD, OCD, and eating disorders.",
      how: "RecenterHub's journaling prompts, mood-tracking insights, and assessment-linked pathways are structured around CBT principles — especially cognitive restructuring and behavioural activation.",
      studies: [
        { ref: "Beck, A.T. (2011). Cognitive Behavior Therapy: Basics and Beyond (2nd ed.). Guilford Press.", link: "https://pubmed.ncbi.nlm.nih.gov/28340831/" },
        { ref: "Hofmann, S.G., et al. (2012). The Efficacy of Cognitive Behavioral Therapy: A Review of Meta-analyses. Cognitive Therapy and Research, 36, 427–440.", link: "https://pubmed.ncbi.nlm.nih.gov/23459093/" },
      ],
    },
    {
      acronym: "ACT",
      name: "Acceptance and Commitment Therapy",
      color: "emerald",
      desc: "ACT is a mindfulness-based behavioural therapy that encourages psychological flexibility — helping people accept difficult thoughts and feelings rather than fighting them, while committing to values-driven action.",
      how: "Our Mood Tracker's sentiment analysis and guided journaling prompts incorporate ACT-aligned reflection techniques, encouraging users to observe emotional states non-judgementally.",
      studies: [
        { ref: "Hayes, S.C., Strosahl, K.D., & Wilson, K.G. (2011). Acceptance and Commitment Therapy: The Process and Practice of Mindful Change (2nd ed.). Guilford Press.", link: "https://pubmed.ncbi.nlm.nih.gov/27499592/" },
        { ref: "A-Tjak, J.G., et al. (2015). A Meta-Analysis of the Efficacy of Acceptance and Commitment Therapy for Clinically Relevant Mental and Physical Health Problems. Psychotherapy and Psychosomatics, 84(1), 30–36.", link: "https://pubmed.ncbi.nlm.nih.gov/25547522/" },
      ],
    },
    {
      acronym: "PHQ-9",
      name: "Patient Health Questionnaire-9",
      color: "purple",
      desc: "The PHQ-9 is the gold-standard clinical screening tool for depression severity, validated across thousands of studies and adopted by the WHO and NHS globally.",
      how: "Built directly into the RecenterHub assessment flow. Scores are interpreted against validated severity thresholds to generate personalised care pathway recommendations.",
      studies: [
        { ref: "Kroenke, K., Spitzer, R.L., & Williams, J.B. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606–613.", link: "https://pubmed.ncbi.nlm.nih.gov/11556941/" },
        { ref: "Löwe, B., et al. (2004). Detecting and monitoring depression with a two-item questionnaire (PHQ-2). Journal of Psychosomatic Research, 58(2), 163–171.", link: "https://pubmed.ncbi.nlm.nih.gov/15036154/" },
      ],
    },
    {
      acronym: "GAD-7",
      name: "Generalised Anxiety Disorder Scale-7",
      color: "orange",
      desc: "A seven-item anxiety screening tool validated for GAD and correlating well with specific anxiety disorders including panic disorder, social anxiety, and PTSD.",
      how: "Integrated into the RecenterHub assessment alongside PHQ-9 to provide a dual-domain anxiety-depression screening profile for each user.",
      studies: [
        { ref: "Spitzer, R.L., Kroenke, K., Williams, J.B., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder. Archives of Internal Medicine, 166(10), 1092–1097.", link: "https://pubmed.ncbi.nlm.nih.gov/16717171/" },
      ],
    },
    {
      acronym: "PCL-5",
      name: "PTSD Checklist for DSM-5",
      color: "rose",
      desc: "The PCL-5 is a 20-item self-report measure assessing DSM-5 PTSD symptoms. Widely used in clinical research and endorsed by the US National Center for PTSD.",
      how: "Included in the RecenterHub assessment to identify trauma indicators and route users towards appropriate trauma-focused care pathways.",
      studies: [
        { ref: "Weathers, F.W., et al. (2013). The PTSD Checklist for DSM-5 (PCL-5). National Center for PTSD. www.ptsd.va.gov.", link: "https://www.ptsd.va.gov/professional/assessment/adult-sr/ptsd-checklist.asp" },
        { ref: "Blevins, C.A., et al. (2015). The Posttraumatic Stress Disorder Checklist for DSM-5 (PCL-5): Development and initial psychometric evaluation. Journal of Traumatic Stress, 28(6), 489–498.", link: "https://pubmed.ncbi.nlm.nih.gov/26606250/" },
      ],
    },
    {
      acronym: "AUDIT",
      name: "Alcohol Use Disorders Identification Test",
      color: "teal",
      desc: "The AUDIT is a 10-item screening tool developed by the World Health Organisation to identify hazardous and harmful alcohol consumption patterns.",
      how: "Used within RecenterHub's substance use screening section to provide users and clinicians with validated risk stratification and care pathway guidance.",
      studies: [
        { ref: "Babor, T.F., et al. (2001). AUDIT: The Alcohol Use Disorders Identification Test — Guidelines for Use in Primary Care (2nd ed.). WHO.", link: "https://www.who.int/publications/i/item/audit-the-alcohol-use-disorders-identification-test" },
      ],
    },
  ];

  const team = [
    {
      name: "Femi Kehinde",
      role: "Founder & CEO",
      initials: "FK",
      gradient: "from-emerald-500 to-teal-600",
      bio: `Femi Kehinde holds a certification in mental health and brings direct clinical experience working with vulnerable populations. As a teacher, he has worked closely with children from orphanage homes, guiding many of them through depression and anxiety using structured interventions including cognitive reframing techniques, behavioural activation exercises, art and play therapy, journaling, and one-on-one talk therapy sessions. His hands-on work with these young people did not happen in a clinical office — it happened in their environments, which gives him a rare ground-level understanding of mental health barriers in under-resourced communities.

Femi has also served as a volunteer with multiple mental health foundations and NGOs, including Grace's Shelter, a shelter supporting abused and homeless women. This work has sharpened his understanding of trauma, crisis response, and the critical importance of safe, stigma-free mental health access. He is currently partnering with Heartrose Care Foundation, a registered organisation dedicated to promoting mental health and advocating for emotional wellbeing — a partnership that directly connects RecenterHub to an established network of practitioners and beneficiaries from day one.`,
      credentials: ["Mental Health Certification", "CBT & Behavioural Activation Practice", "Volunteer — Grace's Shelter", "Partner — Heartrose Care Foundation"],
    },
    {
      name: "Esther Oyebola Adekoya",
      role: "Co-Founder & Clinical Content Lead",
      initials: "EA",
      gradient: "from-purple-500 to-indigo-600",
      bio: `Esther Oyebola Adekoya is an Emotional Health Therapist, certified counsellor, and an Associate Member of the Association of Professional Counsellors of Nigeria (APROCON). She is the President of Heartrose Care Foundation, a Corporate Affairs Commission-registered initiative that promotes and restores emotional health through education and therapeutic support. Her counselling work spans adolescents and adults, with particular focus on helping individuals live with purpose and psychological stability.

Esther is also an established author whose works are embedded in the Lagos State and Oyo State Ministry of Education curriculum. Her published titles include: For How Long, Make it Soon, The Betrothal, Precarious Fate, Isabella's Testimony, For the Wrong Reason, Scar, Beyond the Scar, Strange Affection, The Missing Puzzle, Violated, His Will, Heartless, Healing for Your Depression, Healing for Your Negative Emotions, and FEEL, THINK AND LIVE WELL. Her writing addresses depression, emotional health, sexual wellbeing, and moral challenges facing Nigerian teens and youth. The fact that her books are government curriculum-approved demonstrates both institutional trust and proven reach into the exact demographic RecenterHub is built to serve.`,
      credentials: ["Emotional Health Therapist", "Certified Counsellor — APROCON (Associate)", "President, Heartrose Care Foundation (CAC Registered)", "Lagos & Oyo State Ministry of Education — Curriculum Author"],
    },
    {
      name: "Professor Helen Okhiaofe",
      role: "Clinical Advisor",
      initials: "HO",
      gradient: "from-rose-500 to-pink-600",
      bio: `Professor Helen Okhiaofe is a psychologist and mental health counsellor with over 30 years of professional experience. She is a member of the Nigeria Association of Psychologists and has counselled more than 5,000 individuals, including adults and teenagers. Her depth of clinical practice, academic standing, and professional network within Nigeria's psychological community provides RecenterHub with the institutional credibility needed to build trust with regulators, partner organisations, and the professionals who will serve users on the platform.`,
      credentials: ["Psychologist & Mental Health Counsellor", "30+ Years Clinical Experience", "5,000+ Individuals Counselled", "Member — Nigeria Association of Psychologists"],
    },
  ];

  const securityPoints = [
    { icon: <Lock className="w-5 h-5" />, title: "End-to-End Encryption", desc: "All data in transit is encrypted with TLS 1.3. Data at rest is encrypted using AES-256 on Supabase's secure cloud infrastructure." },
    { icon: <Shield className="w-5 h-5" />, title: "GDPR & HIPAA Aligned Practices", desc: "Our data practices are aligned with GDPR principles and US HIPAA guidance. User health data is never sold or shared with third parties." },
    { icon: <FileText className="w-5 h-5" />, title: "Minimal Data Collection", desc: "We collect only what is necessary to provide care. You can request deletion of your account and all associated data at any time." },
    { icon: <Users className="w-5 h-5" />, title: "Role-Based Access", desc: "Professionals only access data relevant to their clients. Internal access controls ensure no unauthorised staff can view your records." },
    { icon: <CheckCircle className="w-5 h-5" />, title: "Anonymised Analytics", desc: "Platform analytics are aggregated and anonymised. Your individual session data is never used for advertising or profiling." },
  ];

  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-100 text-emerald-700", rose: "bg-rose-100 text-rose-700",
    indigo: "bg-indigo-100 text-indigo-700", purple: "bg-purple-100 text-purple-700",
    teal: "bg-teal-100 text-teal-700", amber: "bg-amber-100 text-amber-700",
    orange: "bg-orange-100 text-orange-700",
  };
  const borderMap: Record<string, string> = {
    indigo: "border-indigo-200", emerald: "border-emerald-200", purple: "border-purple-200",
    orange: "border-orange-200", rose: "border-rose-200", teal: "border-teal-200",
  };
  const bgSoftMap: Record<string, string> = {
    indigo: "bg-indigo-50", emerald: "bg-emerald-50", purple: "bg-purple-50",
    orange: "bg-orange-50", rose: "bg-rose-50", teal: "bg-teal-50",
  };

  return (
    <div className="max-w-5xl mx-auto space-y-16 pb-12">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-8 sm:p-12 text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <span className="text-emerald-100 font-medium text-sm uppercase tracking-widest">About RecenterHub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">
          Built by Practitioners.<br />Grounded in Science.<br />Designed for Everyone.
        </h1>
        <p className="text-emerald-100 text-lg max-w-2xl leading-relaxed">
          RecenterHub is a clinically-informed mental wellness platform built to close the mental health access gap in under-resourced communities — powered by validated screening tools, evidence-based methodologies, and compassionate human connection.
        </p>
      </div>

      {/* ── Vision & Mission ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-7">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
            <Star className="w-5 h-5 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Our Vision</h2>
          <p className="text-gray-600 leading-relaxed">
            A world where every person — regardless of geography, income, or social background — has access to high-quality, stigma-free mental health support and the tools to thrive emotionally and psychologically.
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-7">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
            <Heart className="w-5 h-5 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            To bridge the mental health access gap in under-resourced communities through technology, validated clinical tools, and compassionate care — delivered by and connected to qualified practitioners who understand the communities they serve.
          </p>
        </div>
      </div>

      {/* ── Core Values ── */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Core Values</h2>
        <p className="text-gray-500 mb-6">Every decision we make at RecenterHub is guided by these six principles.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coreValues.map((v, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
              <div className={`w-10 h-10 ${colorMap[v.color]} rounded-xl flex items-center justify-center mb-3`}>
                {v.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{v.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Clinical Backing ── */}
      <div>
        <div className="flex items-start gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Scientific & Clinical Backing</h2>
            <p className="text-gray-500 mt-1">RecenterHub is built on clinically validated methodologies, not guesswork. Every screening tool and therapeutic framework we use has peer-reviewed evidence behind it.</p>
          </div>
        </div>

        <div className="space-y-4">
          {methodologies.map((m, i) => (
            <div key={i} className={`border ${borderMap[m.color]} rounded-xl overflow-hidden`}>
              <button
                onClick={() => setExpandedStudy(expandedStudy === i ? null : i)}
                className={`w-full flex items-center justify-between p-5 text-left ${bgSoftMap[m.color]} hover:brightness-95 transition-all`}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${colorMap[m.color]}`}>{m.acronym}</span>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{m.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 hidden sm:block">{m.desc.slice(0, 80)}…</p>
                  </div>
                </div>
                {expandedStudy === i
                  ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
              </button>

              {expandedStudy === i && (
                <div className="p-5 bg-white border-t border-gray-100 space-y-4">
                  <p className="text-sm text-gray-700 leading-relaxed">{m.desc}</p>
                  <div className={`${bgSoftMap[m.color]} rounded-lg p-4`}>
                    <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">How we use it</p>
                    <p className="text-sm text-gray-700">{m.how}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Peer-Reviewed References</p>
                    <div className="space-y-2">
                      {m.studies.map((s, si) => (
                        <a
                          key={si}
                          href={s.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-2 text-xs text-indigo-700 hover:text-indigo-900 leading-relaxed group"
                        >
                          <ExternalLink className="w-3 h-3 flex-shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform" />
                          {s.ref}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Team ── */}
      <div>
        <div className="flex items-start gap-3 mb-6">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">The Team</h2>
            <p className="text-gray-500 mt-1">RecenterHub was founded by practitioners with lived and professional experience of mental health — not just technologists.</p>
          </div>
        </div>

        <div className="space-y-6">
          {team.map((member, i) => (
            <TeamCard key={i} member={member} />
          ))}
        </div>
      </div>

      {/* ── Privacy & Security ── */}
      <div className="bg-gray-900 rounded-2xl p-7 sm:p-10 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Lock className="w-6 h-6 text-emerald-400" />
          <h2 className="text-2xl font-bold">Privacy & Security</h2>
        </div>
        <p className="text-gray-400 mb-8 max-w-2xl">
          We handle your mental health data with the highest level of care. Here is exactly how we protect you.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {securityPoints.map((pt, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-5 flex items-start gap-4">
              <div className="w-9 h-9 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-emerald-400">
                {pt.icon}
              </div>
              <div>
                <p className="font-semibold text-white text-sm mb-1">{pt.title}</p>
                <p className="text-gray-400 text-xs leading-relaxed">{pt.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-700 pt-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <p className="text-gray-400 text-sm">
            For data requests, deletion, or privacy concerns, contact us at{' '}
            <a href="mailto:privacy@recenterhub.com" className="text-emerald-400 hover:text-emerald-300 font-medium">
              privacy@recenterhub.com
            </a>
          </p>
          <div className="flex gap-3">
            <a href="#" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              Terms of Service
            </a>
          </div>
        </div>
      </div>

      {/* ── Crisis Disclaimer ── */}
      <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h3 className="font-bold text-red-900 mb-2">Crisis Disclaimer</h3>
          <p className="text-sm text-red-800 leading-relaxed mb-3">
            RecenterHub provides mental health screening tools, educational resources, guided journaling, and connections to licensed professionals. <strong>We are not an emergency service.</strong> The assessments and content on this platform are not intended to diagnose medical conditions and do not constitute clinical care or a therapeutic relationship.
          </p>
          <p className="text-sm text-red-800 leading-relaxed mb-3">
            If you are experiencing a <strong>mental health crisis</strong>, are having thoughts of suicide or self-harm, or feel in immediate danger — please:
          </p>
          <ul className="text-sm text-red-800 space-y-1 ml-4 list-disc mb-3">
            <li>Call Nigeria emergency services on <strong>112</strong> or <strong>199</strong></li>
            <li>Contact a Nigerian crisis helpline in our Emergency Contacts section</li>
            <li>Go to your nearest hospital emergency department</li>
            <li>Tell a trusted person near you immediately</li>
          </ul>
          <p className="text-xs text-red-700">
            Professional consultations on RecenterHub do not replace emergency medical care. Users in acute crisis should always contact emergency services first.
          </p>
        </div>
      </div>

    </div>
  );
}

function TeamCard({ member }: { member: any }) {
  const [expanded, setExpanded] = useState(false);
  const shortBio = member.bio.split('\n\n')[0];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-0">
        {/* Avatar panel */}
        <div className={`bg-gradient-to-br ${member.gradient} p-8 sm:w-52 flex flex-col items-center justify-center text-white flex-shrink-0`}>
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-3 border-4 border-white/30">
            <span className="text-2xl font-bold text-white">{member.initials}</span>
          </div>
          <p className="font-bold text-center leading-tight text-base">{member.name}</p>
          <p className="text-white/80 text-xs text-center mt-1 leading-snug">{member.role}</p>
        </div>

        {/* Bio panel */}
        <div className="flex-1 p-6">
          {/* Credentials */}
          <div className="flex flex-wrap gap-2 mb-4">
            {member.credentials.map((c: string, i: number) => (
              <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium border border-gray-200">
                {c}
              </span>
            ))}
          </div>

          {/* Bio text */}
          <p className="text-sm text-gray-700 leading-relaxed mb-3">
            {expanded ? member.bio.replace(/\n\n/g, '\n\n') : shortBio}
          </p>

          {member.bio.includes('\n\n') && (
            <button
              onClick={() => setExpanded(e => !e)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
            >
              {expanded ? <><ChevronUp className="w-3.5 h-3.5" />Read less</> : <><ChevronDown className="w-3.5 h-3.5" />Read full bio</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
