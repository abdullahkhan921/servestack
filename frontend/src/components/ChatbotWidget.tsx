import React, { useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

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
  const { apiConnected, menuItems, promotions, orders, selectedBranch } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hey! 👋 I am the ServeStack In-App Assistant. Ask me about our cheesy menu, deals, order tracking, or top-rated recommendations!',
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text) return;
    setInput('');

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text }]);

    if (apiConnected) {
      try {
        const res = await api.post('/chatbot/message', { message: text });
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, sender: 'bot', text: res.data.reply },
        ]);
        return;
      } catch {
        // local fallback
      }
    }

    const lower = text.toLowerCase();
    let reply = '';
    if (lower.includes('deal') || lower.includes('promo') || lower.includes('discount')) {
      reply =
        '🔥 Active ServeStack Deals:\n' +
        promotions.map((p) => `• ${p.title} — Use code ${p.code}`).join('\n');
    } else if (lower.includes('track')) {
      const match = text.match(/ORD-\d+/i);
      const found = match
        ? orders.find((o) => o.orderNumber.toUpperCase() === match[0].toUpperCase())
        : orders[0];
      reply = found
        ? `📦 Order ${found.orderNumber} is currently ${found.status} (Delivery: ${found.deliveryStatus}, Total: Rs. ${found.total}).`
        : 'Please provide your Order Number like ORD-1001.';
    } else if (lower.includes('location') || lower.includes('where') || lower.includes('address')) {
      reply = `📍 ServeStack Branch: ${selectedBranch.name}\n${selectedBranch.address}\nETA: ${selectedBranch.eta}`;
    } else if (lower.includes('recommend') || lower.includes('best')) {
      const top = menuItems.filter((m) => m.isFeatured).slice(0, 3);
      reply =
        '⭐ Top BERT-Rated Recommendations:\n' +
        top.map((m) => `• ${m.name} — Rs. ${m.price} (${m.sentimentPercent || 95}% positive)`).join('\n');
    } else {
      const cap = lower.match(/under\s+(\d+)/);
      const maxPrice = cap ? Number(cap[1]) : Infinity;
      const matches = menuItems
        .filter((m) => {
          const priceOk = m.price <= maxPrice;
          const kwOk =
            lower.includes('burger')
              ? m.name.toLowerCase().includes('burger')
              : lower.includes('pizza')
              ? m.name.toLowerCase().includes('pizza')
              : true;
          return priceOk && kwOk;
        })
        .slice(0, 4);
      reply =
        matches.length > 0
          ? '🍔 Matching Menu Items:\n' + matches.map((m) => `• ${m.name} — Rs. ${m.price}`).join('\n')
          : 'Try asking about pizzas, burgers under 600, active deals, or track ORD-1001!';
    }

    setMessages((prev) => [...prev, { id: Date.now() + 1, sender: 'bot', text: reply }]);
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
                <div style={{ lineHeight: 1.1 }}>ServeStack Assistant</div>
                <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                  In-App Chatbot • Instant Help
                </div>
              </div>
            </div>
            <button className="btn btn-sm btn-warning rounded-circle p-1" onClick={() => setOpen(false)}>
              <X size={15} />
            </button>
          </div>

          <div className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-2 bg-light">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-2 px-3 rounded-4 small ${
                  m.sender === 'user'
                    ? 'align-self-end bg-dark text-white'
                    : 'align-self-start bg-white border'
                }`}
                style={{ maxWidth: '85%', whiteSpace: 'pre-line' }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-2 pt-2 bg-white border-top d-flex gap-1 overflow-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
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
              placeholder="Ask about menu, deals, tracking..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-sm cz-btn-orange rounded-circle p-2">
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <button type="button" className="cz-chatbot-fab" onClick={() => setOpen((o) => !o)}>
        <MessageCircle size={20} />
        <span className="d-none d-sm-inline">Chat with ServeStack</span>
      </button>
    </>
  );
};
