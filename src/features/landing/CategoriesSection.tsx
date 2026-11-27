import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES_DATA } from '../../data/categoriesData';
import { EventCategoryInfo, EventCategory } from '../../types';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  Crown,
  Sparkles,
  Flame,
  HeartHandshake,
  GraduationCap,
  Briefcase,
  Users,
  Wand2,
  ArrowRight,
  Check,
} from 'lucide-react';

interface CategoriesSectionProps {
  onSelectCategory: (category: EventCategoryInfo) => void;
  onPlanCategory: (category: EventCategoryInfo) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  onSelectCategory,
  onPlanCategory,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>('all');
  const isHi = i18n.language.startsWith('hi');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Crown':
        return <Crown className="w-6 h-6 text-planova-rose" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6 text-planova-olive" />;
      case 'Flame':
        return <Flame className="w-6 h-6 text-planova-brown" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-6 h-6 text-planova-rose" />;
      case 'GraduationCap':
        return <GraduationCap className="w-6 h-6 text-planova-olive" />;
      case 'Briefcase':
        return <Briefcase className="w-6 h-6 text-planova-brown" />;
      case 'Users':
        return <Users className="w-6 h-6 text-planova-rose" />;
      default:
        return <Wand2 className="w-6 h-6 text-planova-olive" />;
    }
  };

  const filteredCategories =
    activeTab === 'all'
      ? CATEGORIES_DATA
      : CATEGORIES_DATA.filter((cat) => cat.id === activeTab);

  return (
    <section id="categories" className="py-20 lg:py-28 bg-[#FFFDF9] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={t('categories.badge')}
          badgeVariant="rose"
          title={t('categories.title')}
          subtitle={t('categories.subtitle')}
        />

        {/* Categories Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar justify-start sm:justify-center">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              activeTab === 'all'
                ? 'bg-planova-brown text-white shadow-warm-sm'
                : 'bg-planova-cream-100 text-planova-brown/80 hover:bg-planova-cream-200'
            }`}
          >
            {t('categories.all')}
          </button>
          {CATEGORIES_DATA.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                activeTab === cat.id
                  ? 'bg-planova-brown text-white shadow-warm-sm'
                  : 'bg-planova-cream-100 text-planova-brown/80 hover:bg-planova-cream-200'
              }`}
            >
              {isHi ? cat.nameHi : cat.name}
            </button>
          ))}
        </div>

        {/* Categories Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCategories.map((category) => (
            <Card
              key={category.id}
              variant="default"
              className="flex flex-col justify-between h-full bg-white/95 border border-planova-pink/40 hover:border-planova-rose/60 transition-all duration-300"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-planova-cream-100 border border-planova-cream-300 flex items-center justify-center mb-4">
                  {getIcon(category.icon)}
                </div>

                <h3 className="text-xl font-display font-bold text-planova-brown mb-2">
                  {isHi ? category.nameHi : category.name}
                </h3>

                <p className="text-xs text-planova-brown/75 leading-relaxed mb-4">
                  {isHi ? category.descriptionHi : category.description}
                </p>

                {/* Sub-events chips */}
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/60 block mb-2">
                    {isHi ? 'शामिल उत्सव:' : 'Featured Ceremonies:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {category.subEvents.slice(0, 4).map((sub, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-planova-cream-100 text-planova-brown/90 border border-planova-cream-300 flex items-center gap-1"
                      >
                        <Check className="w-2.5 h-2.5 text-planova-rose" />
                        {isHi ? sub.hi : sub.en}
                      </span>
                    ))}
                    {category.subEvents.length > 4 && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-planova-pink/20 text-planova-rose">
                        +{category.subEvents.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-planova-cream-200 flex flex-col gap-2">
                <Button
                  variant="cream"
                  size="sm"
                  onClick={() => onSelectCategory(category)}
                  className="w-full text-xs justify-center"
                >
                  {t('categories.viewDetails')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onPlanCategory(category)}
                  className="w-full text-xs justify-center"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  {t('categories.planCategory')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
