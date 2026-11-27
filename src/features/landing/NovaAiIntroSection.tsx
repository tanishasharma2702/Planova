import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Send, Bot, CheckCircle, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';

interface Message {
  role: 'user' | 'nova';
  text: string;
}

export const NovaAiIntroSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const samplePrompts = [
    {
      prompt: isHi
        ? 'उदयपुर में 300 मेहमानों के लिए ₹15 लाख में शाही शादी का खाका तैयार करो'
        : 'Plan a Royal Wedding blueprint in Udaipur for 300 guests with ₹15 Lakhs budget',
      reply: isHi
        ? 'नमस्ते! उदयपुर में ₹15 लाख के बजट में 300 मेहमानों के लिए आदर्श योजना:\n• वेन्यू व हवेली लॉन: ₹6,00,000 (40%)\n• राजस्थानी व मारवाड़ी खानपान (₹1200 प्रति प्लेट): ₹4,80,000 (32%)\n• गेंदा व पीतल फ्लोरल मंडप सजावट: ₹2,20,000 (15%)\n• लोक कलाकार व डीजे: ₹1,00,000 (7%)\n• फोटोग्राफी व सिनेमैटोग्राफी: ₹1,00,000 (6%)\nक्या आप 3D मंडप पूर्वावलोकन देखना चाहेंगे?'
        : 'Namaste! Here is an optimized Udaipur royal wedding blueprint for ₹15 Lakhs (300 guests):\n• Heritage Lawn Venue: ₹6,00,000 (40%)\n• Royal Rajasthani Banquet (₹1200/plate): ₹4,80,000 (32%)\n• Traditional Marigold & Brass Decor: ₹2,20,000 (15%)\n• Folk Troupe & DJ: ₹1,00,000 (7%)\n• Candid Photography & Video: ₹1,00,000 (6%)\nShall we visualize this mandap in the 3D Theme Studio?',
    },
    {
      prompt: isHi
        ? 'कॉलेज फेस्ट के लिए स्पॉन्सरशिप और 30 दिन की चेकलिस्ट चाहिए'
        : 'Generate a 30-day sponsorship & operations checklist for a college cultural fest',
      reply: isHi
        ? 'बिल्कुल! 30-दिवसीय कॉलेज फेस्ट चेकलिस्ट तैयार है:\n• दिन 30-22: स्पॉन्सरशिप पिच डेक व टेक ब्रैंड्स से संपर्क।\n• दिन 21-15: मुख्य कलाकार/बैंड बुकिंग व साउंड स्टेज फाइनल करें।\n• दिन 14-07: कॉलेज रजिस्ट्रेशन पोर्टल लाइव करें व सुरक्षा परमिशन लें।\n• दिन 06-01: वॉलंटियर रन-शीट और ग्रीन रूम व्यवस्था की अंतिम समीक्षा।'
        : 'Certainly! Here is your 30-Day College Cultural Fest Sprint:\n• Days 30-22: Finalize sponsorship pitch decks & outreach to tech/F&B brands.\n• Days 21-15: Lock celebrity artist/band contract & concert sound setup.\n• Days 14-07: Launch online pass booking portal & municipal permissions.\n• Days 06-01: Volunteer day-of run-sheets and emergency medical desk.',
    },
    {
      prompt: isHi
        ? 'पेस्टल थीम पर आधारित बेबी शॉवर के लिए रिटर्न गिफ्ट और मेन्यू सुझाइए'
        : 'Suggest eco-friendly return gifts and high-tea menu for a pastel baby shower',
      reply: isHi
        ? 'गोद भराई (Baby Shower) के लिए सुंदर सुझाव:\n• रिटर्न गिफ्ट्स: मिट्टी के दीये, प्लांट करने योग्य बीज पेन, व सुगंधित ऑर्गेनिक अगरबत्ती किट।\n• मेन्यू: कुल्हड़ मसाला चाय, मिनी पनीर टिक्का क्रोइसैन, व केसर पिस्ता कपकेक्स।'
        : 'Charming ideas for your pastel baby shower:\n• Return Gifts: Seed-paper bookmarks, artisanal scented soy candles & organic honey jars.\n• High-Tea Menu: Kulhad saffron chai, mini paneer tikka sliders, matcha macaroons & fruit tarts.',
    },
  ];

  const [chatLog, setChatLog] = useState<Message[]>([
    {
      role: 'nova',
      text: isHi
        ? 'नमस्ते! मैं नोवा (NOVA) हूँ—PLANOVA का आधिकारिक एआई इवेंट सहायक। आप किस आयोजन की योजना बनाना चाहते हैं?'
        : 'Namaste! I am NOVA—the official AI event architect of PLANOVA. What extraordinary celebration shall we bring to life today?',
    },
  ]);

  const handleSelectPrompt = (prompt: string, reply: string) => {
    setChatLog([
      { role: 'user', text: prompt },
      { role: 'nova', text: reply },
    ]);
  };

  return (
    <section id="nova-ai" className="py-20 lg:py-28 bg-planova-cream-100/50 relative overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-planova-rose/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-planova-olive/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge={t('aiNova.badge')}
          badgeVariant="olive"
          title={t('aiNova.title')}
          subtitle={t('aiNova.subtitle')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Interactive Chat Interface Demo */}
          <div className="lg:col-span-7">
            <Card
              variant="default"
              className="p-0 overflow-hidden border-2 border-planova-pink/50 shadow-warm-lg bg-white/95"
            >
              {/* Chat Header */}
              <div className="px-6 py-4 bg-planova-brown text-planova-cream-100 flex items-center justify-between border-b border-planova-brown-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-planova-rose flex items-center justify-center text-white shadow-sm">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-white">
                        NOVA Assistant
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <span className="text-[11px] text-planova-cream-200">
                      Gemini API • English, हिन्दी, Hinglish
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-planova-cream-200">
                  {t('aiNova.statusOnline')}
                </span>
              </div>

              {/* Chat Messages Body */}
              <div className="p-6 space-y-4 max-h-[380px] overflow-y-auto bg-planova-cream-50/50">
                {chatLog.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'nova' && (
                      <div className="w-8 h-8 rounded-lg bg-planova-rose text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-planova-brown text-white rounded-br-none'
                          : 'bg-white text-planova-brown border border-planova-pink/40 rounded-bl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Quick Prompts */}
              <div className="p-4 bg-white border-t border-planova-cream-200">
                <p className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/70 mb-2">
                  {isHi ? 'उदाहरण प्रश्न पर क्लिक करें:' : 'Try a sample question:'}
                </p>
                <div className="flex flex-col gap-1.5">
                  {samplePrompts.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPrompt(item.prompt, item.reply)}
                      className="text-left text-xs p-2 rounded-xl bg-planova-cream-100 hover:bg-planova-cream-200 text-planova-brown transition-colors flex items-center justify-between group"
                    >
                      <span className="truncate pr-2">“{item.prompt}”</span>
                      <Send className="w-3.5 h-3.5 text-planova-rose opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: NOVA Highlights & Capabilities */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h3 className="text-2xl font-display font-bold text-planova-brown mb-3">
                {t('aiNova.cardTitle')}
              </h3>
              <p className="text-sm text-planova-brown/75 leading-relaxed">
                NOVA is trained on thousands of Indian cultural rituals, venue logistics, realistic city rate-cards, and aesthetic design combinations to offer sensible, actionable planning.
              </p>
            </div>

            <div className="space-y-3.5">
              {(t('aiNova.capabilities', { returnObjects: true }) as string[]).map(
                (cap, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-white/80 border border-planova-cream-300"
                  >
                    <CheckCircle className="w-5 h-5 text-planova-olive shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-semibold text-planova-brown">
                      {cap}
                    </span>
                  </div>
                )
              )}
            </div>

            <div className="p-4 rounded-2xl bg-planova-cream-200/80 border border-planova-cream-400/80 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-planova-rose shrink-0 mt-0.5" />
              <div className="text-xs text-planova-brown/80 leading-relaxed">
                <strong className="text-planova-brown block mb-0.5">
                  Secure Backend Architecture
                </strong>
                Gemini API requests are authenticated and processed server-side through Firebase Cloud Functions. API keys are never exposed in client code.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
