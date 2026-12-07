import React, { useState } from 'react';
import { AlertCircle, Clock, HeartHandshake, Phone, Plus, Shield, Trash2, UserRound } from 'lucide-react';

interface TrustedContact {
  id: number;
  name: string;
  phone: string;
  relationship: string;
}

const NIGERIA_CRISIS_CONTACTS = [
  { name: 'RecenterHub Emergency Support', phone: '08142503778', dial: '+2348142503778', description: 'Urgent RecenterHub support line' },
  { name: 'RecenterHub Emergency Support', phone: '08027150529', dial: '+2348027150529', description: 'Urgent RecenterHub support line' },
  { name: 'SURPIN Suicide Hotline', phone: '0800-567-7467', dial: '08005677467', description: 'Suicide prevention and crisis support' },
  { name: 'Mentally Aware Nigeria Initiative', phone: '0809-210-6493', dial: '08092106493', description: 'Mental health support and guidance' },
  { name: 'Nigeria Emergency Services', phone: '112 / 199', dial: '112', description: 'Immediate national emergency response' },
];

function loadTrustedContacts(): TrustedContact[] {
  try {
    return JSON.parse(localStorage.getItem('recenterhub_trusted_contacts') || '[]');
  } catch {
    return [];
  }
}

export function EmergencyContacts() {
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>(loadTrustedContacts);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');

  const saveTrustedContacts = (contacts: TrustedContact[]) => {
    setTrustedContacts(contacts);
    localStorage.setItem('recenterhub_trusted_contacts', JSON.stringify(contacts));
  };

  const addTrustedContact = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    saveTrustedContacts([
      ...trustedContacts,
      { id: Date.now(), name: name.trim(), phone: phone.trim(), relationship: relationship.trim() },
    ]);
    setName('');
    setPhone('');
    setRelationship('');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <AlertCircle className="w-8 h-8 text-red-600" />
          <h1 className="text-2xl sm:text-3xl text-gray-900">Nigeria Safety Center</h1>
        </div>
        <p className="text-gray-600">Crisis pathways, emergency support, and your trusted contacts in one place.</p>
      </div>

      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-5 sm:p-6 mb-8">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
          <div>
            <h2 className="text-lg font-semibold text-red-900 mb-2">If you are in immediate danger</h2>
            <ul className="space-y-1 text-sm text-red-800">
              <li>Call Nigeria emergency services on 112 or 199.</li>
              <li>Go to the nearest hospital emergency department.</li>
              <li>Ask someone you trust to stay with you.</li>
              <li>Move away from anything you could use to hurt yourself.</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Emergency and crisis contacts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {NIGERIA_CRISIS_CONTACTS.map((contact) => (
            <div key={`${contact.name}-${contact.phone}`} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{contact.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{contact.description}</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
                    <Clock className="w-3.5 h-3.5" />
                    Call when urgent support is needed
                  </div>
                </div>
                <a href={`tel:${contact.dial}`} className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors whitespace-nowrap">
                  <Phone className="w-4 h-4" />
                  {contact.phone}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <HeartHandshake className="w-5 h-5 text-emerald-600" />
          <h2 className="text-xl font-semibold text-gray-900">Trusted contacts</h2>
        </div>
        <p className="text-sm text-gray-600 mb-5">Save people you can call when you feel unsafe, overwhelmed, or need company.</p>

        <form onSubmit={addTrustedContact} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" aria-label="Trusted contact name" className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" aria-label="Trusted contact phone" inputMode="tel" className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
          <input value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Relationship (optional)" aria-label="Relationship" className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
            <Plus className="w-4 h-4" /> Add contact
          </button>
        </form>

        {trustedContacts.length === 0 ? (
          <div className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-600">No trusted contacts saved yet.</div>
        ) : (
          <div className="space-y-3">
            {trustedContacts.map((contact) => (
              <div key={contact.id} className="flex items-center gap-3 border border-gray-200 rounded-lg p-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <UserRound className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 truncate">{contact.name}</p>
                  <p className="text-xs text-gray-500 truncate">{contact.relationship || 'Trusted person'} · {contact.phone}</p>
                </div>
                <a href={`tel:${contact.phone}`} className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg" aria-label={`Call ${contact.name}`}><Phone className="w-5 h-5" /></a>
                <button onClick={() => saveTrustedContacts(trustedContacts.filter((item) => item.id !== contact.id))} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" aria-label={`Remove ${contact.name}`}><Trash2 className="w-5 h-5" /></button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-purple-50 border border-purple-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-purple-700" />
          <h2 className="text-lg font-semibold text-gray-900">Personal safety plan</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-gray-700">
          <div>
            <p className="font-semibold mb-2">Notice warning signs</p>
            <ul className="space-y-1"><li>Feeling hopeless or trapped</li><li>Unbearable emotional pain</li><li>Withdrawing from people and routines</li><li>Sudden or intense mood changes</li></ul>
          </div>
          <div>
            <p className="font-semibold mb-2">Take the next safe step</p>
            <ul className="space-y-1"><li>Call a trusted contact</li><li>Call a crisis support number</li><li>Move to a safe, shared environment</li><li>Seek urgent professional care</li></ul>
          </div>
        </div>
      </section>
    </div>
  );
}
