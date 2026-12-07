import React, { useState } from "react";
import {
  Layers, ChevronDown, ChevronUp, Code, CheckCircle, Clock,
  ExternalLink, Database, Activity, FileText, Users, Zap,
  AlertCircle, Info,
} from "lucide-react";

interface FHIRResource {
  resourceType: string;
  description: string;
  status: "implemented" | "planned" | "in-progress";
  mappings: { field: string; fhirPath: string; example: string }[];
  example: object;
}

const FHIR_RESOURCES: FHIRResource[] = [
  {
    resourceType: "Patient",
    description: "Maps RecenterHub user profiles to FHIR Patient resources, enabling interoperability with EHR systems.",
    status: "planned",
    mappings: [
      { field: "User Name", fhirPath: "Patient.name[0].text", example: "Amara Nwosu" },
      { field: "Date of Birth", fhirPath: "Patient.birthDate", example: "1994-03-15" },
      { field: "Gender", fhirPath: "Patient.gender", example: "female" },
      { field: "Country", fhirPath: "Patient.address[0].country", example: "Nigeria" },
      { field: "Email", fhirPath: "Patient.telecom[0].value", example: "amara@example.com" },
    ],
    example: {
      resourceType: "Patient",
      id: "rcenter-user-001",
      meta: { profile: ["http://hl7.org/fhir/StructureDefinition/Patient"] },
      name: [{ use: "official", text: "Amara Nwosu" }],
      birthDate: "1994-03-15",
      gender: "female",
      address: [{ country: "Nigeria" }],
    },
  },
  {
    resourceType: "Observation",
    description: "Encodes screening tool scores (PHQ-9, GAD-7, PCL-5, AUDIT) as FHIR Observations with LOINC coding.",
    status: "planned",
    mappings: [
      { field: "PHQ-9 Score", fhirPath: "Observation.valueQuantity.value", example: "12" },
      { field: "PHQ-9 LOINC", fhirPath: "Observation.code.coding[0].code", example: "44261-6" },
      { field: "GAD-7 Score", fhirPath: "Observation.valueQuantity.value", example: "9" },
      { field: "GAD-7 LOINC", fhirPath: "Observation.code.coding[0].code", example: "69737-5" },
      { field: "Assessment Date", fhirPath: "Observation.effectiveDateTime", example: "2026-08-03" },
    ],
    example: {
      resourceType: "Observation",
      id: "phq9-assessment-001",
      status: "final",
      code: { coding: [{ system: "http://loinc.org", code: "44261-6", display: "PHQ-9 Quick Depression Assessment" }] },
      subject: { reference: "Patient/rcenter-user-001" },
      effectiveDateTime: "2026-08-03T09:30:00Z",
      valueQuantity: { value: 12, unit: "score", system: "http://unitsofmeasure.org" },
    },
  },
  {
    resourceType: "Encounter",
    description: "Represents telehealth sessions and clinician appointments as FHIR Encounter resources.",
    status: "planned",
    mappings: [
      { field: "Session Type", fhirPath: "Encounter.class.code", example: "VR (virtual)" },
      { field: "Start Time", fhirPath: "Encounter.period.start", example: "2026-08-05T09:00:00Z" },
      { field: "Clinician ID", fhirPath: "Encounter.participant[0].individual.reference", example: "Practitioner/dr-001" },
      { field: "Status", fhirPath: "Encounter.status", example: "finished" },
    ],
    example: {
      resourceType: "Encounter",
      id: "session-001",
      status: "finished",
      class: { system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "VR", display: "virtual" },
      subject: { reference: "Patient/rcenter-user-001" },
      participant: [{ individual: { reference: "Practitioner/dr-adebayo-001" } }],
      period: { start: "2026-08-05T09:00:00Z", end: "2026-08-05T10:00:00Z" },
    },
  },
  {
    resourceType: "QuestionnaireResponse",
    description: "Stores individual assessment question responses as FHIR QuestionnaireResponse resources for detailed clinical exchange.",
    status: "planned",
    mappings: [
      { field: "Assessment ID", fhirPath: "QuestionnaireResponse.questionnaire", example: "Questionnaire/phq-9" },
      { field: "User Answers", fhirPath: "QuestionnaireResponse.item[n].answer[0].valueInteger", example: "2" },
      { field: "Authored Date", fhirPath: "QuestionnaireResponse.authored", example: "2026-08-03" },
      { field: "Response Status", fhirPath: "QuestionnaireResponse.status", example: "completed" },
    ],
    example: {
      resourceType: "QuestionnaireResponse",
      id: "qr-phq9-001",
      questionnaire: "Questionnaire/phq-9",
      status: "completed",
      subject: { reference: "Patient/rcenter-user-001" },
      authored: "2026-08-03T09:30:00Z",
      item: [{ linkId: "1", text: "Little interest or pleasure in doing things", answer: [{ valueInteger: 2 }] }],
    },
  },
  {
    resourceType: "Practitioner",
    description: "Maps verified clinicians to FHIR Practitioner resources with qualification details.",
    status: "planned",
    mappings: [
      { field: "Clinician Name", fhirPath: "Practitioner.name[0].text", example: "Dr. Oluwaseun Adebayo" },
      { field: "Specialization", fhirPath: "Practitioner.qualification[0].code.text", example: "Clinical Psychologist" },
      { field: "License Number", fhirPath: "Practitioner.identifier[0].value", example: "NCP-2024-00341" },
      { field: "License Issuer", fhirPath: "Practitioner.qualifier[0].issuer.display", example: "Nigerian Council of Psychologists" },
    ],
    example: {
      resourceType: "Practitioner",
      id: "dr-adebayo-001",
      name: [{ text: "Dr. Oluwaseun Adebayo" }],
      identifier: [{ system: "https://ncp.gov.ng/practitioners", value: "NCP-2024-00341" }],
      qualification: [{ code: { text: "Clinical Psychologist" }, issuer: { display: "Nigerian Council of Psychologists" } }],
    },
  },
];

const INTEGRATION_ENDPOINTS = [
  { name: "Patient Export", method: "GET", path: "/fhir/R4/Patient/{id}", description: "Export user data as FHIR Patient" },
  { name: "Observation Export", method: "GET", path: "/fhir/R4/Observation?patient={id}", description: "Retrieve all screening observations" },
  { name: "Encounter Export", method: "GET", path: "/fhir/R4/Encounter?patient={id}", description: "Retrieve session/encounter history" },
  { name: "FHIR Bundle", method: "GET", path: "/fhir/R4/Patient/{id}/$everything", description: "Full clinical bundle for EHR import" },
  { name: "Capability Statement", method: "GET", path: "/fhir/R4/metadata", description: "FHIR server capability statement" },
];

function ResourceCard({ resource }: { resource: FHIRResource }) {
  const [expanded, setExpanded] = useState(false);
  const [showExample, setShowExample] = useState(false);

  const statusColor: Record<string, string> = {
    implemented: "bg-emerald-100 text-emerald-700",
    "in-progress": "bg-blue-100 text-blue-700",
    planned: "bg-gray-100 text-gray-600",
  };

  const typeIcon: Record<string, React.ReactNode> = {
    Patient: <Users className="w-4 h-4 text-white" />,
    Observation: <Activity className="w-4 h-4 text-white" />,
    Encounter: <FileText className="w-4 h-4 text-white" />,
    QuestionnaireResponse: <FileText className="w-4 h-4 text-white" />,
    Practitioner: <Users className="w-4 h-4 text-white" />,
  };

  const typeBg: Record<string, string> = {
    Patient: "from-teal-500 to-teal-600",
    Observation: "from-blue-500 to-blue-600",
    Encounter: "from-violet-500 to-violet-600",
    QuestionnaireResponse: "from-amber-500 to-amber-600",
    Practitioner: "from-emerald-500 to-emerald-600",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className={`w-9 h-9 bg-gradient-to-br ${typeBg[resource.resourceType] || "from-gray-400 to-gray-500"} rounded-lg flex items-center justify-center flex-shrink-0`}>
          {typeIcon[resource.resourceType]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-gray-900 font-mono text-sm">{resource.resourceType}</p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor[resource.status]}`}>{resource.status}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{resource.description}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 space-y-4">
          <p className="text-sm text-gray-600 mt-3">{resource.description}</p>

          {/* Field Mappings */}
          <div>
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Field Mappings</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-1.5 pr-3 text-gray-500 font-medium">RecenterHub Field</th>
                    <th className="text-left py-1.5 pr-3 text-gray-500 font-medium">FHIR R4 Path</th>
                    <th className="text-left py-1.5 text-gray-500 font-medium">Example</th>
                  </tr>
                </thead>
                <tbody>
                  {resource.mappings.map((m, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td className="py-1.5 pr-3 text-gray-700">{m.field}</td>
                      <td className="py-1.5 pr-3 font-mono text-blue-600">{m.fhirPath}</td>
                      <td className="py-1.5 text-gray-500">{m.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Example JSON */}
          <div>
            <button
              onClick={() => setShowExample(e => !e)}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Code className="w-3.5 h-3.5" />
              {showExample ? "Hide" : "Show"} example FHIR JSON
            </button>
            {showExample && (
              <pre className="mt-2 bg-gray-900 text-emerald-400 rounded-lg p-3 text-xs overflow-x-auto font-mono leading-relaxed">
                {JSON.stringify(resource.example, null, 2)}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FHIRLayer() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-600 to-cyan-700 rounded-xl flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">HL7 FHIR Integration Layer</h1>
            <p className="text-sm text-gray-500">Standards-based healthcare interoperability (FHIR R4)</p>
          </div>
        </div>
      </div>

      {/* Status notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-blue-800 mb-1">Integration Roadmap</p>
          <p className="text-sm text-blue-700">The FHIR R4 integration layer is currently in design and planning phase. The resource mappings below document the intended interoperability specification for integration with EHR systems, insurance providers, and hospital information systems across Nigeria.</p>
        </div>
      </div>

      {/* Standards badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "FHIR Version", value: "R4 (4.0.1)", icon: <Database className="w-4 h-4 text-cyan-600" /> },
          { label: "Resources Mapped", value: `${FHIR_RESOURCES.length}`, icon: <Layers className="w-4 h-4 text-violet-600" /> },
          { label: "LOINC Codes", value: "PHQ-9, GAD-7", icon: <Activity className="w-4 h-4 text-blue-600" /> },
          { label: "API Standard", value: "REST / JSON", icon: <Zap className="w-4 h-4 text-amber-600" /> },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">{stat.icon}</div>
            <p className="font-bold text-gray-900 text-sm">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* FHIR Resources */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">FHIR R4 Resource Mappings</h2>
        <div className="space-y-3">
          {FHIR_RESOURCES.map(resource => (
            <ResourceCard key={resource.resourceType} resource={resource} />
          ))}
        </div>
      </div>

      {/* API Endpoints */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">Planned API Endpoints</h2>
          <p className="text-xs text-gray-500 mt-0.5">Base URL: https://api.recenterhub.com</p>
        </div>
        <div className="divide-y divide-gray-100">
          {INTEGRATION_ENDPOINTS.map(ep => (
            <div key={ep.name} className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors">
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${ep.method === "GET" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                {ep.method}
              </span>
              <code className="text-xs text-blue-700 font-mono flex-1 min-w-0 truncate">{ep.path}</code>
              <span className="text-xs text-gray-500 hidden sm:block flex-shrink-0">{ep.description}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Compliance info */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" /> Compliance & Standards
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
          {[
            "HL7 FHIR R4 (4.0.1) — Clinical data exchange",
            "LOINC codes for standardised observations",
            "SNOMED CT for clinical terminology",
            "OAuth 2.0 / SMART on FHIR for authorisation",
            "AES-256 encryption for data at rest",
            "TLS 1.3 for data in transit",
            "GDPR Art. 9 — Health data processing",
            "Nigeria Data Protection Act 2023 (NDPA)",
          ].map(item => (
            <div key={item} className="flex items-center gap-1.5">
              <CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <a
            href="https://hl7.org/fhir/R4/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            <ExternalLink className="w-3 h-3" /> HL7 FHIR R4 Specification
          </a>
        </div>
      </div>
    </div>
  );
}
