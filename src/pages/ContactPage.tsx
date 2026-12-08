import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildDirectWhatsAppUrl } from '../utils/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send message.');
      }
      setStatus('success');
      setFeedback('Thank you for reaching out. Our concierge team will respond shortly.');
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setFeedback(err instanceof Error ? err.message : 'Submission failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#5A3828]/15 pb-8 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5A3828]">Client Concierge</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-[#342219]">
          Contact Afsha Fashion&apos;s Hub
        </h1>
        <p className="mt-3 text-[15px] text-[#342219]/80 leading-relaxed">
          Whether you need custom sizing advice, bulk festive inquiries, or order updates, connect with us directly on WhatsApp or leave a note below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Details Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#DCEAF3]/55 border border-[#5A3828]/15 p-7 sm:p-8 space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-[#342219]">
              Direct Concierge Channels
            </h2>

            <div className="space-y-4 text-sm text-[#342219]/85">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#5A3828] shrink-0 mt-1" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A3828] font-semibold">
                    WhatsApp &amp; Phone Support
                  </p>
                  <p className="mt-0.5 font-medium tabular-nums">+91 7981665091</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#5A3828] shrink-0 mt-1" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A3828] font-semibold">
                    Atelier Email
                  </p>
                  <p className="mt-0.5">concierge@afshafashionshub.in</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#5A3828] shrink-0 mt-1" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A3828] font-semibold">
                    Support Hours
                  </p>
                  <p className="mt-0.5">Monday – Saturday, 10:00 AM – 7:30 PM IST</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#5A3828] shrink-0 mt-1" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5A3828] font-semibold">
                    Dispatch Studio
                  </p>
                  <p className="mt-0.5">Banjara Hills, Hyderabad, Telangana — Shipping Pan-India</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#5A3828]/15">
              <a
                href={buildDirectWhatsAppUrl("Hello Afsha Fashion's Hub! I would like to inquire about your collection.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-6 py-3 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp (+91 7981665091)
              </a>
            </div>
          </div>

          <div className="bg-[#FAF8F4] border border-[#5A3828]/15 p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5A3828]">
              Follow Our Lookbook
            </h3>
            <div className="mt-3 flex gap-5 text-sm font-medium text-[#342219]">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#5A3828]">
                Instagram
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#5A3828]">
                Facebook
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#5A3828]">
                Pinterest
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#5A3828]/15 p-7 sm:p-10">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#342219]">
            Send a Personal Inquiry
          </h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                  Phone / WhatsApp
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-[#5A3828]">
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about the piece, size, or occasion you are looking for..."
                className="mt-2 w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#5A3828]/30 text-sm text-[#342219]"
              />
            </div>

            {feedback && (
              <p
                role="status"
                className={`text-xs font-medium px-4 py-3 border ${
                  status === 'error'
                    ? 'bg-[#DCEAF3]/50 border-[#5A3828] text-[#5A3828]'
                    : 'bg-[#DCEAF3] border-[#5A3828]/25 text-[#342219]'
                }`}
              >
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="min-h-[48px] px-8 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] disabled:opacity-60 transition-colors"
            >
              {status === 'submitting' ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
