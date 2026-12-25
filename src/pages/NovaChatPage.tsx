import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { chatWithNova } from '../services/geminiService';
import { getEventsByUser } from '../services/dataService';
import { voiceService } from '../services/voiceService';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Trash2,
  Lightbulb,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const NovaChatPage: React.FC = () => {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const isHi = i18n.language.startsWith('hi');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: isHi
        ? `नमस्ते ${user?.fullName || ''}! मैं नोवा (NOVA) हूँ—PLANOVA का आधिकारिक एआई इवेंट आर्किटेक्ट।\n\nआप मुझसे शादी, जन्मदिन, पूजा, बजट, 3D सजावट या निमंत्रण पत्र से जुड़ा कोई भी सवाल हिंदी, अंग्रेजी या हिंग्लिश में पूछ सकते हैं। आज हम किस उत्सव की योजना बनाएं?`
        : `Namaste ${user?.fullName || ''}! I am NOVA—the official AI event architect for PLANOVA.\n\nI can help you brainstorm themes, design 3D mandap aesthetics, calculate realistic Indian city budgets, draft catering menus, or guide you through any PLANOVA tool. What celebration shall we plan today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeEventsCount, setActiveEventsCount] = useState(0);

  // Voice States (STT & TTS)
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const isSttSupported = voiceService.isSpeechRecognitionSupported();
  const isTtsSupported = voiceService.isSpeechSynthesisSupported();

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((evs) => setActiveEventsCount(evs.length));
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      voiceService.cancelSpeech();
      voiceService.stopListening();
    };
  }, []);

  const quickPrompts = isHi
    ? [
        'उदयपुर में 400 मेहमानों के लिए ₹20 लाख में रॉयल शादी का बजट खाका बनाइए',
        'हल्दी और मेहंदी के लिए बेस्ट फ्लोरल डेकोरेशन थीम्स सुझाइए',
        'कॉलेज फेस्ट के लिए स्पॉन्सरशिप व मार्केटिंग चेकलिस्ट तैयार करें',
        'पेस्टल थीम वाले जन्मदिन के लिए शुद्ध शाकाहारी हाई-टी मेन्यू बताइए',
      ]
    : [
        'Plan a royal palace wedding budget breakdown for 400 guests under ₹20 Lakhs in Udaipur',
        'Suggest unique floral and lighting ideas for an open-air evening Mehendi',
        'Draft a 30-day checklist and volunteer run-sheet for a college cultural fest',
        'What are the best vegetarian catering items for an executive corporate gala?',
      ];

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = textToSend || inputPrompt;
    if (!prompt.trim() || isLoading) return;

    // Stop listening if user hits send
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    }

    const userMsg: ChatItem = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: prompt.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);
    setVoiceError(null);

    try {
      const historyForApi = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const replyText = await chatWithNova(
        historyForApi,
        prompt.trim(),
        i18n.language,
        {
          userName: user?.fullName,
          activeEventsCount,
        }
      );

      const novaMsg: ChatItem = {
        id: `reply_${Date.now()}`,
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, novaMsg]);
    } catch (err: unknown) {
      const errorMsg: ChatItem = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content:
          err instanceof Error
            ? `⚠️ ${err.message}`
            : isHi
            ? '⚠️ जेमिनी एआई सेवा से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
            : '⚠️ Could not reach Gemini API. Please check your network or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    voiceService.cancelSpeech();
    setSpeakingMessageId(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: isHi
          ? 'चैट साफ़ कर दी गई है। आप नया सवाल पूछ सकते हैं!'
          : 'Conversation cleared. How else may I assist you with your celebration?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Toggle Voice Input (Speech-to-Text)
  const handleToggleVoiceInput = () => {
    setVoiceError(null);
    if (!isSttSupported) {
      setVoiceError(
        isHi
          ? 'आपके ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया Chrome या Edge का उपयोग करें।'
          : 'Speech recognition is not supported in this browser. Please use Chrome or Edge.'
      );
      return;
    }

    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      const started = voiceService.startListening({
        lang: isHi ? 'hi-IN' : 'en-IN',
        onResult: (transcript, isFinal) => {
          setInputPrompt(transcript);
          if (isFinal) {
            setIsListening(false);
          }
        },
        onError: (errMsg) => {
          setIsListening(false);
          setVoiceError(errMsg);
        },
        onEnd: () => {
          setIsListening(false);
        },
      });
      if (started) {
        setIsListening(true);
      }
    }
  };

  // Toggle Voice Output (Text-to-Speech)
  const handleToggleSpeak = (msgId: string, content: string) => {
    if (!isTtsSupported) {
      return;
    }

    if (speakingMessageId === msgId) {
      voiceService.cancelSpeech();
      setSpeakingMessageId(null);
    } else {
      setSpeakingMessageId(msgId);
      voiceService.speak(content, isHi ? 'hi-IN' : 'en-IN', () => {
        setSpeakingMessageId(null);
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 rounded-3xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-planova-rose text-white flex items-center justify-center shadow-rose-glow">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  NOVA AI Assistant
                </h2>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
                Official PLANOVA Event Architect • English, हिन्दी & Hinglish • Voice Enabled
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearChat}
              className="p-2 rounded-xl text-planova-brown/60 hover:text-planova-brown hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface transition-colors"
              title={isHi ? 'चैट साफ़ करें' : 'Clear Chat History'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Voice Error Notification */}
        {voiceError && (
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between">
            <span>{voiceError}</span>
            <button
              onClick={() => setVoiceError(null)}
              className="text-xs font-bold underline ml-2"
            >
              {isHi ? 'बंद करें' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* Chat History Container */}
        <Card
          variant="default"
          className="p-4 sm:p-6 min-h-[500px] max-h-[620px] overflow-y-auto flex flex-col justify-between dark:bg-planova-dark-card dark:border-planova-dark-border"
        >
          <div className="space-y-4 pb-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-planova-rose text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed shadow-sm relative group ${
                    msg.role === 'user'
                      ? 'bg-planova-brown text-white rounded-br-none'
                      : 'bg-planova-cream-50 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text border border-planova-cream-300 dark:border-planova-dark-border rounded-bl-none'
                  }`}
                >
                  {msg.content}
                  <div className="flex items-center justify-between mt-1.5 pt-1 border-t border-black/5 dark:border-white/5">
                    {msg.role === 'assistant' && isTtsSupported ? (
                      <button
                        onClick={() => handleToggleSpeak(msg.id, msg.content)}
                        className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-lg transition-colors ${
                          speakingMessageId === msg.id
                            ? 'bg-planova-rose text-white font-bold animate-pulse'
                            : 'text-planova-brown/60 dark:text-planova-dark-muted hover:text-planova-brown hover:bg-planova-cream-200/50'
                        }`}
                        title={
                          speakingMessageId === msg.id
                            ? isHi
                              ? 'आवाज़ रोकें'
                              : 'Stop speaking'
                            : isHi
                            ? 'बोलकर सुनाएं'
                            : 'Listen to response'
                        }
                      >
                        {speakingMessageId === msg.id ? (
                          <>
                            <VolumeX className="w-3 h-3" />
                            <span>{isHi ? 'रोकें' : 'Stop'}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3" />
                            <span>{isHi ? 'सुनें' : 'Listen'}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span />
                    )}
                    <span
                      className={`block text-[10px] ${
                        msg.role === 'user'
                          ? 'text-white/60'
                          : 'text-planova-brown/50 dark:text-planova-dark-muted'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-planova-cream-300 dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-planova-rose text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3.5 rounded-2xl bg-planova-cream-100 dark:bg-planova-dark-surface text-xs font-semibold text-planova-brown dark:text-planova-dark-text flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-planova-rose animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-planova-rose animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-planova-rose animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs text-planova-brown/70 dark:text-planova-dark-muted ml-1">
                    {isHi ? 'नोवा विचार कर रही है...' : 'NOVA is thinking...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Suggestions */}
          <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border">
            <div className="flex items-center gap-1.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 dark:text-planova-dark-muted">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>{isHi ? 'सुझाए गए प्रश्न:' : 'Suggested Inquiries:'}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {quickPrompts.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(q)}
                  className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-planova-cream-100 dark:bg-planova-dark-surface hover:bg-planova-cream-200 text-planova-brown dark:text-planova-dark-text border border-planova-cream-300 dark:border-planova-dark-border transition-colors truncate max-w-full"
                >
                  “{q}”
                </button>
              ))}
            </div>

            {/* Input Bar with Voice Mic Button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  placeholder={
                    isListening
                      ? isHi
                        ? 'सुन रहे हैं... बोलिए...'
                        : 'Listening... speak now...'
                      : isHi
                      ? 'नोवा से कोई भी सवाल पूछें (हिंदी, अंग्रेजी या हिंग्लिश में)...'
                      : 'Ask NOVA anything about your event, budget, decor, or PLANOVA tools...'
                  }
                  className={`w-full px-4 py-3 rounded-2xl border ${
                    isListening
                      ? 'border-planova-rose ring-2 ring-planova-rose/40 bg-planova-rose/5'
                      : 'border-planova-cream-300 dark:border-planova-dark-border bg-planova-cream-50/50 dark:bg-planova-dark-surface'
                  } text-xs sm:text-sm text-planova-brown dark:text-planova-dark-text placeholder:text-planova-brown/40 outline-none focus:ring-2 focus:ring-planova-rose transition-all`}
                />
              </div>

              {/* Microphone Button (Speech to Text) */}
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                className={`p-3 rounded-2xl border transition-all shrink-0 ${
                  isListening
                    ? 'bg-red-500 text-white border-red-600 animate-pulse shadow-md shadow-red-500/30'
                    : 'bg-white dark:bg-planova-dark-surface text-planova-brown dark:text-planova-dark-text border-planova-cream-300 dark:border-planova-dark-border hover:bg-planova-cream-100'
                }`}
                title={
                  isListening
                    ? isHi
                      ? 'रिकॉर्डिंग रोकें'
                      : 'Stop recording'
                    : isHi
                    ? 'आवाज़ से पूछें (माइक)'
                    : 'Ask with voice (mic)'
                }
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!inputPrompt.trim() || isLoading}
                className="shadow-rose-glow shrink-0 px-4"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};
