import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { cn } from '../lib/utils';

const GREETING = {
  role: 'model',
  text: "Hi! 🎬 I'm the MovieHub AI assistant. Ask me for recommendations, genres, languages or anything about our plans.",
};

const SUGGESTIONS = ['Suggest a good action movie', 'What Sinhala movies do you have?', 'Which plan should I choose?'];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const send = async (text = input) => {
    const message = text.trim();
    if (!message || loading) return;

    // History sent to the API excludes the greeting, error bubbles and the questions that caused them
    const history = messages
      .slice(1)
      .filter((m, i, arr) => !m.error && !(m.role === 'user' && arr[i + 1]?.error));
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: message }]);
    setLoading(true);

    try {
      const { data } = await api.post('/chatbot', { message, history });
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'model', error: true, text: getErrorMessage(err, "Sorry, I couldn't reach the AI right now.") }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={open}
        className={cn(
          'fixed bottom-5 right-5 z-[200] grid h-14 w-14 place-items-center rounded-full shadow-2xl transition-all duration-300 hover:scale-105',
          open ? 'bg-zinc-800' : 'bg-gradient-to-br from-primary to-red-800 shadow-primary/40'
        )}
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-7 w-7" />}
        {!open && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />}
      </button>

      <div
        role="dialog"
        aria-label="MovieHub AI assistant"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'fixed bottom-24 right-4 z-[200] flex max-h-[min(600px,calc(100vh-8rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111114]/95 shadow-[0_25px_60px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-all duration-300 sm:right-5 sm:w-[380px]',
          'origin-bottom-right',
          open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        )}
      >
        <header className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-primary/20 to-transparent px-4 py-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary to-red-800">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold">MovieHub AI</h3>
            <p className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Powered by Google Gemini
            </p>
          </div>
          <button type="button" onClick={() => setMessages([GREETING])} aria-label="Start a new conversation" title="New conversation" className="grid h-8 w-8 place-items-center rounded-lg text-gray-400 transition hover:bg-white/10 hover:text-white">
            <RotateCcw className="h-4 w-4" />
          </button>
        </header>

        <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {messages.map((msg, i) => (
            <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-primary text-white'
                    : msg.error
                      ? 'rounded-bl-sm border border-red-500/30 bg-red-500/10 text-red-200'
                      : 'rounded-bl-sm border border-white/5 bg-white/[0.07] text-gray-100'
                )}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin text-primary" /> Thinking...
            </div>
          )}

          {messages.length === 1 && !loading && (
            <div className="space-y-2 pt-1">
              <p className="px-1 text-xs text-gray-500">Try asking:</p>
              {SUGGESTIONS.map((q) => (
                <button key={q} type="button" onClick={() => send(q)} className="block w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-gray-300 transition hover:border-primary/40 hover:bg-white/10">
                  {q}
                </button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="border-t border-white/10 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition focus-within:border-primary/50">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about movies..."
              aria-label="Message"
              rows={1}
              maxLength={500}
              className="max-h-24 flex-1 resize-none bg-transparent text-sm placeholder-gray-500 focus:outline-none"
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
