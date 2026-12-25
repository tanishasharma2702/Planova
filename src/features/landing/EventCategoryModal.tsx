import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { EventCategoryInfo } from '../../types';
import { Sparkles, Check, IndianRupee, ArrowRight, Palette } from 'lucide-react';

interface EventCategoryModalProps {
  category: EventCategoryInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onPlanEvent: (category: EventCategoryInfo) => void;
}

export const EventCategoryModal: React.FC<EventCategoryModalProps> = ({
  category,
  isOpen,
  onClose,
  onPlanEvent,
}) => {
  const { t, i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  if (!category) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isHi ? category.nameHi : category.name}
      subtitle={isHi ? category.descriptionHi : category.description}
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Estimated Budget Range */}
        <div className="p-4 rounded-2xl bg-planova-cream-100 border border-planova-cream-300 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-planova-brown text-planova-cream-100 flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-planova-olive" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-planova-brown/60 block">
                {isHi ? 'अनुमानित बजट दायरा' : 'Typical Budget Benchmark'}
              </span>
              <span className="text-base font-bold text-planova-brown">
                {category.avgBudgetRange}
              </span>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-planova-olive/30 text-planova-brown">
            AI-Optimized
          </span>
        </div>

        {/* Included Ceremonies / Sub-events */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-planova-brown mb-3">
            {isHi ? 'शामिल रस्में व उत्सव' : 'Included Ceremonies & Stages'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {category.subEvents.map((sub, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-planova-cream-300 text-xs font-medium text-planova-brown"
              >
                <Check className="w-4 h-4 text-planova-rose shrink-0" />
                <span>{isHi ? sub.hi : sub.en}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular 3D Themes */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-4 h-4 text-planova-rose" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-planova-brown">
              {isHi ? 'लोकप्रिय 3D डेकोरेशन थीम्स' : 'Curated 3D Decoration Themes'}
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {category.popularThemes.map((th, idx) => (
              <span
                key={idx}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-planova-pink/20 text-planova-rose-900 border border-planova-pink/40 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-planova-rose" />
                <span>{isHi ? th.hi : th.en}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-planova-cream-200 flex flex-col sm:flex-row gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="w-full sm:w-1/3 justify-center text-xs"
          >
            {t('common.close')}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onPlanEvent(category);
            }}
            className="w-full sm:w-2/3 justify-center shadow-rose-glow text-xs"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {t('categories.planCategory')}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
