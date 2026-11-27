import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  X,
  Minus,
  Maximize2,
  Minimize2,
  Send,
  ExternalLink,
  Bot,
  User,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { chatWithNova } from '../../services/geminiService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'nova';
  text: string;
  timestamp: string;
  isDemoFallback?: boolean;
}

export const FloatingNovaWidget: React.FC = () => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const location = useLocation();
  const isHi = i18n.language.startsWith('hi');

  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_1',
      sender: 'nova',
      text: isHi
        ? 'नमस्ते! मैं NOVA हूँ, आपकी AI उत्सव सह-योजनाकार। आज आपके किस आयोजन या बजट की योजना बनानी है?'
        : 'Namaste! I am NOVA, your intelligent celebration co-planner. How can I assist with your venue, decor, catering, or budget today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Context awareness based on active route
  const getRouteContext = () => {
    const path = location.pathname;
    if (path.includes('budget')) return 'User is actively reviewing the Event Budget & Expense Manager.';
    if (path.includes('guests')) return 'User is actively managing Guest RSVPs, dietary needs, and invitations.';
    if (path.includes('decor-studio')) return 'User is in the AI Decoration Studio designing mandap, lighting, and stage concepts.';
    if (path.includes('seating-planner')) return 'User is in the AI Seating Arrangement Planner assigning tables.';
    if (path.includes('catering-planner')) return 'User is designing an Indian Regional Catering Menu and calculating quantities.';
    if (path.includes('risk-predictor')) return 'User is inspecting Event Risks and Contingency Checklists.';
    if (path.includes('vendor-finder')) return 'User is searching for verified local vendors and boutiques via OpenStreetMap.';
    if (path.includes('invitations')) return 'User is creating a couture digital invitation card.';
    if (path.includes('studio')) return 'User is in the interactive 3D Theme Studio.';
    return 'User is in the general PLANOVA workspace.';
  };

  const quickChips = isHi
    ? [
        'डेकोरेशन और मंडप के नए विचार',
        '200 मेहमानों का अनुमानित बजट',
        'मेरी चेकलिस्ट का रिव्यू करो',
        'एक सुंदर निमंत्रण संदेश लिखो',
      ]
    : [
        'Suggest decoration ideas',
        'Estimate budget for 200 guests',
        'Review my preparation checklist',
        'Help me write a royal invitation',
      ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      }));

      const context = {
        userName: user?.fullName || 'Host',
        activeEventsCount: 1,
      };

      // Call Gemini API through backend proxy
      const replyText = await chatWithNova(
        history,
        `${text}\n[Context: ${getRouteContext()}]`,
        isHi ? 'hi' : 'en',
        context
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `nova_${Date.now()}`,
          sender: 'nova',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      // Offline / Quota Fallback
      const fallbackReply = isHi
        ? 'आपके उत्सव के लिए: मौसम के अनुसार रजनीगंधा और गेंदे के फूलों का संयोजन, 2700K वार्म एम्बर लाइटिंग और स्टेज पर पीतल के दीपदान शाही लुक देते हैं। बजट को ध्यान में रखते हुए वेंडर से 10% फ्लेक्सिबल प्लेट्स पर सहमति बनाएं।'
        : 'For your celebration: Warm 2,700K amber lighting paired with authentic marigold and mogra cascades elevates royal heritage aesthetics. Consider staggering food refills in 75-portion batches to maintain freshness while keeping food waste near zero.';

      setMessages((prev) => [
        ...prev,
        {
          id: `nova_fallback_${Date.now()}`,
          sender: 'nova',
          text: fallbackReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDemoFallback: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open NOVA AI Co-Planner"
            className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-planova-brown via-[#8B4513] to-planova-rose text-white shadow-xl hover:shadow-rose-glow hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-planova-cream-200 group-hover:rotate-12 transition-transform duration-300" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold leading-none tracking-wide">NOVA AI</span>
              <span className="text-[10px] text-planova-cream-300 font-medium leading-tight">
                {isHi ? 'सह-योजनाकार' : 'Co-Planner'}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Floating Chat Drawer / Popup Window */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 flex flex-col bg-white dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border shadow-2xl rounded-3xl overflow-hidden ${
            isExpanded
              ? 'inset-4 md:inset-10'
              : 'bottom-6 right-6 w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-planova-brown via-[#8B4513] to-planova-rose text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center border border-white/20">
                <Sparkles className="w-4 h-4 text-planova-cream-200" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold tracking-wide">NOVA AI Co-Planner</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[10px] text-white/80 truncate max-w-[200px]">
                  {getRouteContext()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Link
                to="/nova"
                onClick={() => setIsOpen(false)}
                title={isHi ? 'फुल स्क्रीन खोलें' : 'Open Full Screen'}
                className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Restore' : 'Maximize'}
                className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FFFDF9] dark:bg-planova-dark-bg">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'nova' && (
                  <div className="w-7 h-7 rounded-full bg-planova-rose/20 text-planova-rose flex items-center justify-center shrink-0 mt-0.5 border border-planova-rose/30">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-planova-rose text-white rounded-br-xs shadow-xs'
                      : 'bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border text-planova-brown dark:text-planova-dark-text rounded-bl-xs shadow-warm-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  {msg.isDemoFallback && (
                    <div className="mt-2 pt-2 border-t border-amber-200/50 flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE</span>
                    </div>
                  )}

                  <span
                    className={`block text-[9px] mt-1 text-right ${
                      msg.sender === 'user' ? 'text-white/70' : 'text-planova-brown/40 dark:text-planova-cream-400/50'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-planova-brown text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold">
                    {user?.fullName ? user.fullName[0] : 'U'}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-planova-brown/70 p-2">
                <div className="w-2 h-2 rounded-full bg-planova-rose animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-planova-olive animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-planova-brown animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] font-medium text-planova-brown/60">
                  {isHi ? 'NOVA सोच रही है...' : 'NOVA is thinking...'}
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Prompt Chips */}
          <div className="px-3 py-2 bg-planova-cream-100/60 dark:bg-planova-dark-card border-t border-planova-cream-300 dark:border-planova-dark-border overflow-x-auto flex gap-1.5 scrollbar-none">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                disabled={isLoading}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-white dark:bg-planova-dark-surface border border-planova-cream-300 dark:border-planova-dark-border text-planova-brown dark:text-planova-dark-text hover:border-planova-rose hover:text-planova-rose transition-colors disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-planova-dark-surface border-t border-planova-cream-300 dark:border-planova-dark-border flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                isHi
                  ? 'NOVA से पूछें (उदा. संगीत के लिए क्या करें?)...'
                  : 'Ask NOVA (e.g., recommend Sangeet timeline)...'
              }
              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text focus:outline-none focus:ring-2 focus:ring-planova-rose/50"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-2 rounded-xl bg-planova-rose text-white hover:bg-planova-rose/90 disabled:opacity-50 transition-colors shadow-warm-sm shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
