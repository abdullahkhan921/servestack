import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';

interface Msg {
  id: number;
  sender: 'user' | 'bot';
  text: string;
}

const QUICK_PROMPTS = [
  'Burgers under 600',
  'Show active deals',
  'Recommend best dishes',
  'Track ORD-1001',
  'Restaurant location',
];

export const ChatbotWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `web_${Date.now()}`);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hey! 👋 I am the ServeStack AI Assistant. Ask me anything about our live menu, prices, ingredients, active deals, or order tracking (e.g. ORD-1001)!',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;
    setInput('');

    const historyPayload = messages
      .slice(-10)
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('model' as const),
        text: m.text,
      }));

    const orderMatch = text.match(/ORD-[A-Z0-9-]+/i);

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text }]);
    setLoading(true);

    try {
      const res = await api.post('/chat', {
        message: text,
        history: historyPayload,
        orderId: orderMatch ? orderMatch[0].toUpperCase() : undefined,
        sessionId,
      });

      const replyText =
        res.data?.reply ||
        'I received your message, but could not generate a response right now. Please try again!';

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: replyText },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Sorry, I am having trouble reaching the ServeStack AI server right now. Please try again in a few seconds!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="cz-chatbot-window">
          <div
            className="p-3 d-flex align-items-center justify-content-between"
            style={{ background: '#191919', color: '#ffcb05' }}
          >
            <div className="d-flex align-items-center gap-2 fw-bold">
              <Bot size={20} />
              <div>
                <div className="d-flex align-items-center gap-1" style={{ lineHeight: 1.1 }}>
                  <span>ServeStack Assistant</span>
                  <Sparkles size={13} />
                </div>
                <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                  AI-Powered • Live Menu &amp; Order Tracking
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-warning rounded-circle p-1"
              aria-label="Close ServeStack Assistant"
              onClick={() => setOpen(false)}
            >
              <X size={15} />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-2 bg-light"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-2 px-3 rounded-4 small ${
                  m.sender === 'user'
                    ? 'align-self-end bg-dark text-white'
                    : 'align-self-start bg-white border'
                }`}
                style={{ maxWidth: '86%', whiteSpace: 'pre-line' }}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div
                className="align-self-start bg-white border p-2 px-3 rounded-4 small text-muted d-inline-flex align-items-center gap-2"
                style={{ maxWidth: '86%' }}
              >
                <Loader2 size={14} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                <span>ServeStack Assistant is thinking...</span>
              </div>
            )}
          </div>

          <div className="px-2 pt-2 bg-white border-top d-flex gap-1 overflow-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(q)}
                className="btn btn-sm btn-outline-secondary rounded-pill text-nowrap"
                style={{ fontSize: '0.72rem' }}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="p-2 bg-white d-flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              className="form-control form-control-sm rounded-pill px-3"
              placeholder="Ask about menu, ingredients, deals, or ORD-1001..."
              value={input}
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn btn-sm cz-btn-orange rounded-circle p-2"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="cz-chatbot-fab"
        aria-label="Open ServeStack AI Assistant"
        onClick={() => setOpen((o) => !o)}
      >
        <MessageCircle size={20} />
        <span className="d-none d-sm-inline">Chat with ServeStack</span>
      </button>
    </>
  );
};
