import React, { useState } from 'react';
import { Calendar, ChefHat, FileText, ShoppingBag, Timer, X } from 'lucide-react';
import guidePlanCalendarImg from '../assets/images/guide_plan_calendar_1796923114865.jpg';
import guidePasteRecipeImg from '../assets/images/guide_paste_recipe_1796923114898.jpg';
import guideSmartGroceryImg from '../assets/images/guide_smart_grocery_1796923116195.jpg';
import guidePrepTimersImg from '../assets/images/guide_prep_timers_1796923116165.jpg';
import { useTranslation } from '../i18n/LanguageContext';
import { BubbleIconButton } from './BubbleControls';

export const GUIDE_ASSETS = {
  calendar: guidePlanCalendarImg,
  pasteRecipe: guidePasteRecipeImg,
  grocery: guideSmartGroceryImg,
  prep: guidePrepTimersImg,
} as const;

interface GuideImageFrameProps {
  src: string;
  alt: string;
  fallbackIcon?: React.ReactNode;
  fallbackLabel?: string;
  className?: string;
}

export const GuideImageFrame: React.FC<GuideImageFrameProps> = ({
  src,
  alt,
  fallbackIcon,
  fallbackLabel,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`aspect-[4/3] w-full rounded-xl bg-gradient-to-br from-[#F3EFEC] via-[#EAE4E0] to-[#E4D5CB] border border-[#D9D0CB] flex flex-col items-center justify-center gap-2 p-4 text-center text-[#6A6754] ${className}`}
      >
        {fallbackIcon || <ChefHat className="w-7 h-7 text-[#B86B4B]" />}
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#2E2D24]">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <div className={`aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D9D0CB] bg-[#F3EFEC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
};

interface VisualHowToGuideProps {
  onSelectStep: (step: 'calendar' | 'import' | 'grocery' | 'prep') => void;
  onClose?: () => void;
}

export const VisualHowToGuide: React.FC<VisualHowToGuideProps> = ({
  onSelectStep,
  onClose,
}) => {
  const { t } = useTranslation();

  const cards: Array<{
    key: 'calendar' | 'import' | 'grocery' | 'prep';
    src: string;
    title: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'calendar',
      src: guidePlanCalendarImg,
      title: t.guide.step1Title,
      description: t.guide.step1Desc,
      icon: <Calendar className="w-4 h-4 text-[#B86B4B]" />,
    },
    {
      key: 'import',
      src: guidePasteRecipeImg,
      title: t.guide.step2Title,
      description: t.guide.step2Desc,
      icon: <FileText className="w-4 h-4 text-[#B86B4B]" />,
    },
    {
      key: 'grocery',
      src: guideSmartGroceryImg,
      title: t.guide.step3Title,
      description: t.guide.step3Desc,
      icon: <ShoppingBag className="w-4 h-4 text-[#6A6754]" />,
    },
    {
      key: 'prep',
      src: guidePrepTimersImg,
      title: t.guide.step4Title,
      description: t.guide.step4Desc,
      icon: <Timer className="w-4 h-4 text-[#6A6754]" />,
    },
  ];

  return (
    <section
      aria-label={t.guide.sectionTitle}
      className="bg-[#FAF8F6]/90 maloxie-peach-block rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#2E2D24]">
            {t.guide.sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#6A6754] mt-0.5">
            {t.guide.sectionSubtitle}
          </p>
        </div>

        {onClose && (
          <BubbleIconButton
            variant="default"
            iconSize="sm"
            onClick={onClose}
            aria-label={t.guide.hideLabel}
          >
            <X className="w-4 h-4" />
          </BubbleIconButton>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectStep(card.key)}
            className="group text-left rounded-xl bg-[#FAF8F6] border border-[#D9D0CB] hover:border-[#908B6F] p-3 space-y-3 transition-all hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A6754]"
          >
            <GuideImageFrame
              src={card.src}
              alt={card.title}
              fallbackIcon={card.icon}
              fallbackLabel={card.title}
            />
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2E2D24] group-hover:text-[#9E5236] transition-colors">
                {card.icon}
                <span>{card.title}</span>
              </div>
              <p className="text-xs text-[#4A483A] leading-relaxed">
                {card.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
