import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, ChevronDown, HelpCircle, Send } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import useAuth from '../hooks/useAuth';
import { cn } from '../lib/utils';

const FAQS = [
  { q: 'How do I watch on MovieHub?', a: 'Create an account, choose a subscription plan and press Play on any title. Titles marked "Free" can be watched without a subscription.' },
  { q: 'Can I download movies to watch offline?', a: 'No. To respect licensing agreements, all content is streamed online only.' },
  { q: 'How do I cancel my subscription?', a: 'Open My Account from the profile menu and click "Cancel" in the Subscription section. You can re-subscribe at any time.' },
  { q: 'Which payment methods are accepted?', a: 'All major credit and debit cards (Visa, Mastercard, American Express) through Stripe. Your card details never touch our servers.' },
  { q: 'Can I watch on multiple devices?', a: 'Yes. Basic allows 1 screen, Standard 2 screens and Premium up to 4 screens at the same time.' },
  { q: 'What is the AI assistant?', a: 'The chat button in the bottom-right corner opens an assistant powered by Google Gemini. It knows our catalogue and can recommend titles in English or Sinhala.' },
  { q: 'How are ratings calculated?', a: 'Each title shows an editorial score out of 10. Members can also leave their own 1-5 star reviews on the title page.' },
];

export default function FAQ() {
  const { user } = useAuth();
  const [open, setOpen] = useState(0);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('/enquiries', form);
      setSent(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 pt-32">
      <header className="mb-12 text-center">
        <HelpCircle className="mx-auto mb-4 h-12 w-12 text-primary" />
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">Frequently asked questions</h1>
        <p className="mt-3 text-gray-400">Everything you need to know about MovieHub.</p>
      </header>

      <div className="space-y-3">
        {FAQS.map((faq, i) => {
          const isOpen = open === i;
          return (
            <div key={faq.q} className="card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold transition hover:bg-white/[0.03]"
              >
                {faq.q}
                <ChevronDown className={cn('h-5 w-5 shrink-0 text-gray-400 transition', isOpen && 'rotate-180 text-primary')} />
              </button>
              <div id={`faq-${i}`} hidden={!isOpen} className="px-5 pb-5 text-sm leading-relaxed text-gray-400">
                {faq.a}
              </div>
            </div>
          );
        })}
      </div>

      <section id="contact" className="mt-20 scroll-mt-28">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold">Still have questions?</h2>
          <p className="mt-2 text-gray-400">Send us a message and we&apos;ll get back to you within 24 hours.</p>
        </div>

        <div className="card p-6 md:p-8">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-400" />
              <h3 className="text-2xl font-bold">Message sent!</h3>
              <p className="mt-2 text-gray-400">We&apos;ll reply to <strong className="text-white">{form.email}</strong> soon.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="label">Your name</label>
                  <input id="c-name" name="name" required maxLength={80} value={form.name} onChange={onChange} className="input" />
                </div>
                <div>
                  <label htmlFor="c-email" className="label">Email</label>
                  <input id="c-email" name="email" type="email" required value={form.email} onChange={onChange} className="input" />
                </div>
              </div>
              <div>
                <label htmlFor="c-message" className="label">Message</label>
                <textarea id="c-message" name="message" required rows={5} maxLength={2000} value={form.message} onChange={onChange} placeholder="How can we help?" className="input resize-none" />
              </div>
              <button type="submit" disabled={sending} className="btn-primary">
                <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
