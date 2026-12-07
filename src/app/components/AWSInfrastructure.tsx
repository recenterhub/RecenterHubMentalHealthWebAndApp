import React, { useState, useEffect } from "react";
import {
  Cloud, Database, Shield, Brain, Globe, Zap, Server,
  CheckCircle, AlertCircle, Clock, ChevronDown, ChevronUp,
  Copy, ExternalLink, RefreshCw, Lock, BarChart2, FileText,
  Cpu, HardDrive, Network, Activity,
} from "lucide-react";
import { isAWSConfigured, isS3Configured, isAPIConfigured, AWS_REGION } from "../../aws/amplifyConfig";

interface ServiceStatus {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "connected" | "not-configured" | "checking";
  icon: React.ReactNode;
  gradient: string;
  envVars: string[];
  docUrl: string;
  usedFor: string;
  metrics?: { label: string; value: string }[];
}

const ENV_VAR_GUIDE = [
  { key: "VITE_AWS_REGION", description: "AWS region for all services", example: "eu-west-1", required: true },
  { key: "VITE_AWS_USER_POOL_ID", description: "Cognito User Pool ID", example: "eu-west-1_AbCdEfGh", required: true },
  { key: "VITE_AWS_USER_POOL_WEB_CLIENT_ID", description: "Cognito App Client ID", example: "1abc2defghijk3lmnopqrstu4v", required: true },
  { key: "VITE_AWS_IDENTITY_POOL_ID", description: "Cognito Identity Pool ID (for S3 access)", example: "eu-west-1:12345678-1234-1234-1234-123456789abc", required: false },
  { key: "VITE_AWS_S3_BUCKET", description: "S3 bucket name for file storage", example: "recenterhub-storage-prod", required: false },
  { key: "VITE_AWS_S3_REGION", description: "S3 bucket region (if different from main region)", example: "eu-west-1", required: false },
  { key: "VITE_AWS_API_GATEWAY_URL", description: "API Gateway endpoint for Lambda functions", example: "https://abc123.execute-api.eu-west-1.amazonaws.com/prod", required: false },
  { key: "VITE_AWS_CLOUDFRONT_DOMAIN", description: "CloudFront distribution domain for CDN", example: "d1234abcdef8gh.cloudfront.net", required: false },
];

const ARCHITECTURE_LAYERS = [
  {
    label: "Users",
    color: "bg-emerald-50 border-emerald-200",
    items: ["Web Browser (React)", "Mobile (Responsive PWA)"],
  },
  {
    label: "CDN & Hosting",
    color: "bg-blue-50 border-blue-200",
    items: ["CloudFront (CDN)", "S3 Static Hosting", "Route 53 (DNS)"],
  },
  {
    label: "Authentication",
    color: "bg-violet-50 border-violet-200",
    items: ["Cognito User Pools", "Cognito Identity Pools", "MFA / TOTP"],
  },
  {
    label: "API Layer",
    color: "bg-amber-50 border-amber-200",
    items: ["API Gateway (REST)", "Lambda Functions", "Amplify DataStore"],
  },
  {
    label: "Data & Storage",
    color: "bg-teal-50 border-teal-200",
    items: ["DynamoDB (NoSQL)", "S3 (Files & Exports)", "CloudWatch (Logs)"],
  },
  {
    label: "AI / ML",
    color: "bg-rose-50 border-rose-200",
    items: ["Comprehend (Sentiment)", "Translate (Multilingual)", "Transcribe (Speech-to-text)"],
  },
];

function ServiceCard({ service }: { service: ServiceStatus }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    connected: { label: "Connected", color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle className="w-3.5 h-3.5" /> },
    "not-configured": { label: "Not configured", color: "text-amber-600", bg: "bg-amber-50", icon: <AlertCircle className="w-3.5 h-3.5" /> },
    checking: { label: "Checking…", color: "text-blue-600", bg: "bg-blue-50", icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" /> },
  };

  const cfg = statusConfig[service.status];

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className={`w-10 h-10 bg-gradient-to-br ${service.gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
          {service.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900 text-sm">{service.name}</p>
            <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
              {cfg.icon} {cfg.label}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 truncate">{service.usedFor}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 space-y-3">
          <p className="text-sm text-gray-600 mt-3">{service.description}</p>

          {service.metrics && service.status === "connected" && (
            <div className="grid grid-cols-3 gap-2">
              {service.metrics.map((m, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">{m.label}</p>
                  <p className="text-sm font-bold text-gray-900">{m.value}</p>
                </div>
              ))}
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Required Environment Variables</p>
            <div className="space-y-1">
              {service.envVars.map(v => (
                <div key={v} className="flex items-center gap-2 bg-gray-900 rounded-lg px-3 py-1.5">
                  <code className="text-xs text-emerald-400 font-mono flex-1">{v}</code>
                  <button
                    onClick={() => navigator.clipboard?.writeText(v)}
                    className="text-gray-500 hover:text-gray-300 transition-colors"
                    title="Copy"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <a
            href={service.docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            <ExternalLink className="w-3 h-3" /> AWS Documentation
          </a>
        </div>
      )}
    </div>
  );
}

function EnvVarRow({ item, copied, onCopy }: { item: typeof ENV_VAR_GUIDE[0]; copied: string; onCopy: (key: string) => void }) {
  const hasValue = Boolean(import.meta.env[item.key]);
  return (
    <div className={`p-3 rounded-lg border ${hasValue ? "bg-emerald-50 border-emerald-200" : "bg-gray-50 border-gray-200"}`}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <code className="text-xs font-mono font-semibold text-gray-900">{item.key}</code>
            {item.required && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">Required</span>}
            {hasValue && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">e.g. {item.example}</p>
        </div>
        <button
          onClick={() => onCopy(item.key)}
          className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 mt-0.5"
          title="Copy key name"
        >
          {copied === item.key ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default function AWSInfrastructure() {
  const [activeTab, setActiveTab] = useState<"overview" | "services" | "setup" | "architecture">("overview");
  const [copiedKey, setCopiedKey] = useState("");
  const [awsReady, setAwsReady] = useState(false);
  const [s3Ready, setS3Ready] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    setAwsReady(isAWSConfigured());
    setS3Ready(isS3Configured());
    setApiReady(isAPIConfigured());
  }, []);

  const handleCopy = (key: string) => {
    navigator.clipboard?.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  const configuredCount = [awsReady, s3Ready, apiReady].filter(Boolean).length;

  const services: ServiceStatus[] = [
    {
      id: "cognito",
      name: "Amazon Cognito",
      category: "Auth",
      description: "Manages user sign-up, sign-in, MFA, and role-based access control. Replaces or augments Supabase auth with enterprise-grade identity management, including clinician and admin role groups.",
      status: awsReady ? "connected" : "not-configured",
      icon: <Shield className="w-5 h-5 text-white" />,
      gradient: "from-violet-500 to-violet-600",
      envVars: ["VITE_AWS_USER_POOL_ID", "VITE_AWS_USER_POOL_WEB_CLIENT_ID", "VITE_AWS_IDENTITY_POOL_ID"],
      docUrl: "https://docs.aws.amazon.com/cognito/latest/developerguide/getting-started-with-cognito-user-pools.html",
      usedFor: "Authentication, MFA, role-based access (user / clinician / admin)",
      metrics: [
        { label: "User Pools", value: "1" },
        { label: "MFA", value: "TOTP" },
        { label: "Region", value: AWS_REGION },
      ],
    },
    {
      id: "s3",
      name: "Amazon S3",
      category: "Storage",
      description: "Scalable object storage for profile photos, clinical session notes, FHIR bundle exports, and assessment data exports. Replaces localStorage base64 storage with secure, encrypted cloud storage.",
      status: s3Ready ? "connected" : "not-configured",
      icon: <HardDrive className="w-5 h-5 text-white" />,
      gradient: "from-amber-500 to-amber-600",
      envVars: ["VITE_AWS_S3_BUCKET", "VITE_AWS_S3_REGION"],
      docUrl: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/GetStartedWithS3.html",
      usedFor: "Profile photos, clinical notes, FHIR bundles, assessment exports",
      metrics: [
        { label: "Encryption", value: "AES-256" },
        { label: "Versioning", value: "On" },
        { label: "Access", value: "Private" },
      ],
    },
    {
      id: "dynamodb",
      name: "Amazon DynamoDB",
      category: "Database",
      description: "Serverless NoSQL database for real-time mood entries, journal entries, consent audit trails, and professional applications — all accessed via API Gateway + Lambda.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Database className="w-5 h-5 text-white" />,
      gradient: "from-blue-500 to-blue-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL"],
      docUrl: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GettingStartedDynamoDB.html",
      usedFor: "Mood logs, journal entries, consent records, assessment history",
    },
    {
      id: "lambda",
      name: "AWS Lambda",
      category: "Compute",
      description: "Serverless functions handling business logic, FHIR transformations, notification dispatch, AI service proxying, and DynamoDB operations without managing server infrastructure.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Zap className="w-5 h-5 text-white" />,
      gradient: "from-orange-500 to-orange-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL"],
      docUrl: "https://docs.aws.amazon.com/lambda/latest/dg/getting-started.html",
      usedFor: "Business logic, FHIR transforms, AI service proxy, notifications",
    },
    {
      id: "apigateway",
      name: "API Gateway",
      category: "API",
      description: "Managed REST API layer that routes requests to Lambda functions, enforces Cognito authorisation, handles rate limiting, and provides HTTPS endpoints for all backend operations.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Network className="w-5 h-5 text-white" />,
      gradient: "from-teal-500 to-teal-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL"],
      docUrl: "https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html",
      usedFor: "REST API routing, Cognito auth, rate limiting, HTTPS",
    },
    {
      id: "comprehend",
      name: "Amazon Comprehend",
      category: "AI/ML",
      description: "Natural language processing for real-time sentiment analysis on mood tracker notes and journal entries. Provides POSITIVE / NEGATIVE / NEUTRAL / MIXED classification with confidence scores.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Brain className="w-5 h-5 text-white" />,
      gradient: "from-rose-500 to-rose-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL"],
      docUrl: "https://docs.aws.amazon.com/comprehend/latest/dg/getting-started.html",
      usedFor: "Mood note sentiment analysis, journal theme detection",
    },
    {
      id: "translate",
      name: "Amazon Translate",
      category: "AI/ML",
      description: "Neural machine translation for real-time content translation supporting English, French, Arabic, Portuguese, and Swahili. Augments the static LanguageContext with live translation of dynamic user content.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Globe className="w-5 h-5 text-white" />,
      gradient: "from-cyan-500 to-cyan-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL"],
      docUrl: "https://docs.aws.amazon.com/translate/latest/dg/what-is.html",
      usedFor: "Dynamic content translation (en, fr, ar, pt, sw)",
    },
    {
      id: "transcribe",
      name: "Amazon Transcribe",
      category: "AI/ML",
      description: "Automatic speech recognition for the Clinician Portal — converts audio session recordings stored in S3 into accurate, timestamped text transcripts for clinical documentation.",
      status: apiReady ? "connected" : "not-configured",
      icon: <Cpu className="w-5 h-5 text-white" />,
      gradient: "from-purple-500 to-purple-600",
      envVars: ["VITE_AWS_API_GATEWAY_URL", "VITE_AWS_S3_BUCKET"],
      docUrl: "https://docs.aws.amazon.com/transcribe/latest/dg/getting-started.html",
      usedFor: "Clinician audio notes → text transcription",
    },
    {
      id: "cloudfront",
      name: "Amazon CloudFront",
      category: "CDN",
      description: "Content delivery network that serves the RecenterHub React app and S3 assets with reliable performance for users across Nigeria.",
      status: Boolean(import.meta.env.VITE_AWS_CLOUDFRONT_DOMAIN) ? "connected" : "not-configured",
      icon: <Globe className="w-5 h-5 text-white" />,
      gradient: "from-slate-500 to-slate-600",
      envVars: ["VITE_AWS_CLOUDFRONT_DOMAIN"],
      docUrl: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.html",
      usedFor: "CDN for static assets, profile photos, and reliable access across Nigeria",
    },
    {
      id: "cloudwatch",
      name: "Amazon CloudWatch",
      category: "Monitoring",
      description: "Centralised monitoring, logging, and alerting for all AWS services. Tracks Lambda invocations, API Gateway errors, DynamoDB throughput, and Cognito authentication events.",
      status: awsReady ? "connected" : "not-configured",
      icon: <Activity className="w-5 h-5 text-white" />,
      gradient: "from-green-500 to-green-600",
      envVars: ["VITE_AWS_REGION"],
      docUrl: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/GettingStarted.html",
      usedFor: "Logs, metrics, alarms, Lambda & API Gateway monitoring",
    },
  ];

  const connectedCount = services.filter(s => s.status === "connected").length;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">AWS Cloud Infrastructure</h1>
            <p className="text-sm text-gray-500">Amazon Web Services integration for RecenterHub</p>
          </div>
        </div>
      </div>

      {/* Status banner */}
      {configuredCount === 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800 mb-1">AWS not yet connected</p>
            <p className="text-sm text-amber-700">Add your AWS environment variables to enable cloud services. See the Setup Guide tab for step-by-step instructions.</p>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <p className="text-sm text-emerald-800">{connectedCount} of {services.length} AWS services connected · Region: <strong>{AWS_REGION}</strong></p>
        </div>
      )}

      {/* Stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Services", value: `${connectedCount}/${services.length}`, icon: <Cloud className="w-4 h-4 text-amber-600" />, bg: "bg-amber-50" },
          { label: "Region", value: AWS_REGION, icon: <Globe className="w-4 h-4 text-blue-600" />, bg: "bg-blue-50" },
          { label: "Auth", value: awsReady ? "Cognito" : "Pending", icon: <Shield className="w-4 h-4 text-violet-600" />, bg: "bg-violet-50" },
          { label: "Storage", value: s3Ready ? "S3 Active" : "Pending", icon: <HardDrive className="w-4 h-4 text-teal-600" />, bg: "bg-teal-50" },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-3">
            <div className={`w-8 h-8 ${s.bg} rounded-lg flex items-center justify-center mb-2`}>{s.icon}</div>
            <p className="text-sm font-bold text-gray-900 truncate">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 overflow-x-auto">
        {([
          { id: "overview", label: "Overview" },
          { id: "services", label: "Services" },
          { id: "architecture", label: "Architecture" },
          { id: "setup", label: "Setup Guide" },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-white text-amber-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Authentication", service: "Cognito", feature: "MFA, Role Groups", connected: awsReady, icon: <Shield className="w-5 h-5" />, color: "text-violet-600" },
              { label: "File Storage", service: "S3", feature: "Photos, FHIR bundles", connected: s3Ready, icon: <HardDrive className="w-5 h-5" />, color: "text-amber-600" },
              { label: "Database", service: "DynamoDB", feature: "Mood, Journal, Consent", connected: apiReady, icon: <Database className="w-5 h-5" />, color: "text-blue-600" },
              { label: "AI Sentiment", service: "Comprehend", feature: "Mood note analysis", connected: apiReady, icon: <Brain className="w-5 h-5" />, color: "text-rose-600" },
              { label: "Translation", service: "Translate", feature: "5 languages (live)", connected: apiReady, icon: <Globe className="w-5 h-5" />, color: "text-cyan-600" },
              { label: "Transcription", service: "Transcribe", feature: "Session audio → text", connected: apiReady, icon: <Cpu className="w-5 h-5" />, color: "text-purple-600" },
            ].map(item => (
              <div key={item.label} className={`bg-white border rounded-xl p-4 ${item.connected ? "border-emerald-200" : "border-gray-200"}`}>
                <div className={`${item.color} mb-2`}>{item.icon}</div>
                <p className="font-semibold text-gray-900 text-sm">{item.service}</p>
                <p className="text-xs text-gray-500 mb-2">{item.feature}</p>
                <div className={`flex items-center gap-1 text-xs font-medium ${item.connected ? "text-emerald-600" : "text-amber-500"}`}>
                  {item.connected ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  {item.connected ? "Connected" : "Not configured"}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-5 text-white">
            <h3 className="font-bold mb-3 flex items-center gap-2"><Zap className="w-4 h-4 text-amber-400" /> How RecenterHub uses AWS</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>→ <span className="text-white font-medium">Profile photos</span> upload to S3 (replacing base64 localStorage)</p>
              <p>→ <span className="text-white font-medium">Mood journal entries</span> sync to DynamoDB via Lambda</p>
              <p>→ <span className="text-white font-medium">Sentiment analysis</span> on mood notes via Amazon Comprehend</p>
              <p>→ <span className="text-white font-medium">FHIR bundles</span> export as JSON to S3 for EHR integration</p>
              <p>→ <span className="text-white font-medium">Clinical session audio</span> transcribed via Amazon Transcribe</p>
              <p>→ <span className="text-white font-medium">Dynamic translations</span> for user-generated content via Amazon Translate</p>
              <p>→ <span className="text-white font-medium">Consent audit trail</span> stored in DynamoDB with immutable timestamps</p>
            </div>
          </div>
        </div>
      )}

      {/* Services Tab */}
      {activeTab === "services" && (
        <div className="space-y-3">
          {services.map(service => <ServiceCard key={service.id} service={service} />)}
        </div>
      )}

      {/* Architecture Tab */}
      {activeTab === "architecture" && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">RecenterHub uses a layered serverless architecture on AWS. Each layer is independently scalable and HIPAA/GDPR-aligned.</p>
          <div className="space-y-3">
            {ARCHITECTURE_LAYERS.map((layer, i) => (
              <div key={i} className={`border rounded-xl p-4 ${layer.color}`}>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{layer.label}</p>
                <div className="flex flex-wrap gap-2">
                  {layer.items.map(item => (
                    <span key={item} className="text-sm bg-white/70 text-gray-800 px-2.5 py-1 rounded-lg border border-white/50 font-medium">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
            <p className="font-semibold mb-1">Data residency</p>
            <p>All data is stored in <strong>{AWS_REGION || "the configured AWS region"}</strong> and governed by RecenterHub's Nigeria-focused privacy and security controls, including the Nigeria Data Protection Act 2023.</p>
          </div>
        </div>
      )}

      {/* Setup Guide Tab */}
      {activeTab === "setup" && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-1">Prerequisites</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• An AWS account — <a href="https://aws.amazon.com/free" target="_blank" rel="noopener noreferrer" className="underline">aws.amazon.com/free</a></li>
              <li>• AWS CLI installed and configured (<code className="bg-blue-100 px-1 rounded">aws configure</code>)</li>
              <li>• Amplify CLI installed (<code className="bg-blue-100 px-1 rounded">npm install -g @aws-amplify/cli</code>)</li>
            </ul>
          </div>

          {/* Steps */}
          <div className="space-y-4">
            {[
              {
                step: 1,
                title: "Initialise Amplify in your project",
                code: "amplify init --name recenterhub",
                note: "Follow the prompts. Select your AWS profile and eu-west-1 as the default region.",
              },
              {
                step: 2,
                title: "Add Cognito Authentication",
                code: "amplify add auth",
                note: "Choose 'Default configuration with Social Provider' → enable email sign-in → add MFA (TOTP optional).",
              },
              {
                step: 3,
                title: "Add S3 Storage",
                code: "amplify add storage",
                note: "Select 'Content (Images, audio, video, etc.)'. Set access: Auth users read/write, Guests no access.",
              },
              {
                step: 4,
                title: "Add API Gateway + DynamoDB",
                code: "amplify add api",
                note: "Select REST → create Lambda functions for each resource (assessments, mood-entries, journal-entries, consents). DynamoDB tables are auto-created.",
              },
              {
                step: 5,
                title: "Deploy all resources",
                code: "amplify push --yes",
                note: "Amplify provisions all resources and outputs the configuration values you need for environment variables.",
              },
              {
                step: 6,
                title: "Copy output values to environment variables",
                code: "amplify status",
                note: "Copy User Pool ID, Client ID, S3 bucket name, and API Gateway URL from the output.",
              },
            ].map(s => (
              <div key={s.step} className="flex gap-4">
                <div className="w-7 h-7 bg-amber-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                  {s.step}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm mb-1">{s.title}</p>
                  <div className="flex items-center gap-2 bg-gray-900 rounded-lg px-3 py-2 mb-2">
                    <code className="text-emerald-400 font-mono text-xs flex-1">{s.code}</code>
                    <button onClick={() => handleCopy(s.code)} className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0">
                      {copiedKey === s.code ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">{s.note}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Environment variables */}
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Environment Variables Reference</h3>
            <p className="text-xs text-gray-500 mb-3">Add these to your <code className="bg-gray-100 px-1 rounded">.env.local</code> file (local dev) or deployment platform secrets (production).</p>
            <div className="space-y-2">
              {ENV_VAR_GUIDE.map(item => (
                <EnvVarRow key={item.key} item={item} copied={copiedKey} onCopy={handleCopy} />
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <p className="font-semibold mb-1">Security note</p>
            <p>Never commit <code className="bg-amber-100 px-1 rounded">.env.local</code> to version control. The <code className="bg-amber-100 px-1 rounded">VITE_</code> prefix exposes values to the browser — ensure no secret keys (AWS Secret Access Key, etc.) are included. Use Cognito Identity Pools for temporary, scoped credentials instead.</p>
          </div>
        </div>
      )}
    </div>
  );
}
