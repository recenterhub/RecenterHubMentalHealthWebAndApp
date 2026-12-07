import React from 'react';
import { Phone, MessageSquare, Heart, AlertTriangle, X, ArrowRight } from 'lucide-react';

interface CrisisModalProps {
  onClose: () => void;
  onTalkToProfessional?: () => void;
}

const CRISIS_RESOURCES = [
  {
    country: 'Nigeria',
    lines: [
      { label: 'SURPIN Suicide Hotline', number: '0800-567-7467', type: 'call' },
      { label: 'COPE (Lagos)', number: '01-892-4000', type: 'call' },
      { label: 'Mentally Aware Nigeria', number: '0809-210-6493', type: 'call' },
    ],
  },
  {
    country: 'Emergency',
    lines: [
      { label: 'Emergency Services (Nigeria)', number: '199 / 112', type: 'call' },
      { label: 'NEMA Emergency', number: '08076465555', type: 'call' },
    ],
  },
];

export function CrisisModal({ onClose, onTalkToProfessional }: CrisisModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 to-rose-600 rounded-t-2xl p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center flex-shrink-0">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">You're Not Alone</h2>
                <p className="text-rose-100 text-sm mt-0.5">
                  We noticed something in what you wrote. Help is available right now.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white text-opacity-70 hover:text-opacity-100 flex-shrink-0 mt-1"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Immediate message */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-900">
              If you are in immediate danger, please call emergency services (199 / 112) right now. A trained counsellor is ready to listen — reaching out is a sign of strength.
            </p>
          </div>

          {/* Crisis lines */}
          {CRISIS_RESOURCES.map(group => (
            <div key={group.country}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {group.country}
              </h3>
              <div className="space-y-2">
                {group.lines.map(line => (
                  <div
                    key={line.label}
                    className="flex items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {line.type === 'call' && <Phone className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                      {line.type === 'text' && <MessageSquare className="w-4 h-4 text-purple-600 flex-shrink-0" />}
                      {line.type === 'link' && <ArrowRight className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                      <span className="text-sm text-gray-700 font-medium truncate">{line.label}</span>
                    </div>
                    {line.type === 'call' ? (
                      <a
                        href={`tel:${line.number.replace(/\D/g, '')}`}
                        className="text-sm font-bold text-emerald-700 hover:text-emerald-900 flex-shrink-0"
                      >
                        {line.number}
                      </a>
                    ) : line.type === 'text' ? (
                      <span className="text-sm font-bold text-purple-700 flex-shrink-0">{line.number}</span>
                    ) : (
                      <span className="text-sm text-blue-600 flex-shrink-0">{line.number}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Actions */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            {onTalkToProfessional && (
              <button
                onClick={onTalkToProfessional}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4" />
                Talk to a Professional Now
              </button>
            )}
            <button
              onClick={onClose}
              className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              I'm Safe — Continue
            </button>
          </div>

          <p className="text-xs text-gray-400 text-center">
            This alert was triggered to ensure your safety. Your wellbeing is our priority.
          </p>
        </div>
      </div>
    </div>
  );
}
