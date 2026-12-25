import React from 'react';
import { Eye, Lock } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { CardArtwork, CardRings, CardDots, ICON_TO_CLASS } from './CardArtwork';

const ViewButton = ({ label = 'VIEW', requireAuth, onClick }) => (
  <button type="button" onClick={onClick} className="download-btn">
    <span>{label}</span>
    {requireAuth ? <Lock size={15} strokeWidth={2.2} /> : <Eye size={18} strokeWidth={2} />}
  </button>
);

const DiamondDivider = () => (
  <div className="section-divider-diamond sm:hidden w-full" aria-hidden="true">
    <span className="sdd-line" />
    <span className="sdd-diamond" />
    <span className="sdd-dot sdd-dot-a" />
    <span className="sdd-dot sdd-dot-b" />
  </div>
);

const SLUG_TO_CLASS = {
  'free-website': 'card-resource',
  'free-course': 'card-resource',
  'apk-building': 'apk-card',
  'bot-making': 'bot-card',
  security: 'security-card',
  'api-key': 'api-card',
  'review-project': 'review-card',
  'pc-tools': 'pctools-card',
};

const SLUG_TO_ELEMENT_ID = {
  'free-website': 'card-free-website',
  'free-course': 'card-free-course',
  'apk-building': 'card-apk',
  'bot-making': 'card-bot',
  security: 'card-security',
  'api-key': 'card-api',
  'review-project': 'card-review',
  'pc-tools': 'card-pctools',
};

const SLUG_TO_HIGHLIGHT_KEY = {
  'free-website': 'Free Web',
  'free-course': 'Free Course',
  'apk-building': 'APK',
  'bot-making': 'BOT',
  security: 'Security',
  'api-key': 'API',
  'review-project': 'Review',
  'pc-tools': 'PC Tools',
};

const SLUG_TO_CATEGORY_HEADER = {
  'free-website': 'RESOURCE',
  'free-course': 'COURSE',
  'apk-building': 'APK',
  'bot-making': 'BOT',
  security: 'SECURITY',
  'api-key': 'API',
  'review-project': 'REVIEW',
  'pc-tools': 'TOOLS',
};

export default function ResourceSection({ highlightedCard, onOpenCard }) {
  const { sections, cards } = useSite();

  const publishedSections = sections.filter((s) => s.is_published);

  const renderCard = (card, idx, secAnim = 'default') => {
    const highlightKey = SLUG_TO_HIGHLIGHT_KEY[card.slug] || card.title;
    const isHl = highlightedCard === highlightKey;
    const extraCls = SLUG_TO_CLASS[card.slug] || ICON_TO_CLASS[card.icon_style] || 'card-resource';
    const elId = SLUG_TO_ELEMENT_ID[card.slug] || `card-${card.slug}`;
    const headerText = SLUG_TO_CATEGORY_HEADER[card.slug] || (card.corner_ribbon || card.title).toUpperCase();

    const chosenAnim =
      card.animation_style && card.animation_style !== 'default'
        ? card.animation_style
        : secAnim && secAnim !== 'default'
        ? secAnim
        : 'default';
    const animCls = chosenAnim !== 'default' ? `anim-${chosenAnim}` : '';
    const animDur = card.animation_speed ? `${card.animation_speed}s` : '3.5s';
    const ribbonText = card.corner_ribbon || 'NEW';

    return (
      <div
        key={card.id}
        id={elId}
        className="card-slot animate-fade-in-up scroll-mt-24 w-full flex flex-col items-center"
        style={{ animationDelay: `${0.12 + idx * 0.05}s` }}
      >
        <div className="category-header">
          <h2>{headerText}</h2>
        </div>
        <div
          className={`feature-card ${extraCls} ${animCls} relative ${isHl ? 'free-web-popping' : ''}`}
          style={{ '--anim-dur': animDur }}
        >
          <span className="corner-ribbon" data-ribbon={ribbonText} />
          <div className="border-wrapper">
            <div className="card-border-animation" style={{ animationDuration: animDur }} />
          </div>
          <div className={`card-inner ${isHl ? 'free-web-highlight-glow' : ''}`}>
            <span className="card-fx-overlay" aria-hidden="true" />
            <div className="badge">{card.badge_text || '100% Free'}</div>
            <h3 className="card-title">{card.title}</h3>
            <div className="sec-loader" aria-hidden="true">
              <CardRings />
              <CardArtwork style={card.icon_style} uid={card.id.slice(0, 8)} />
              <CardDots />
            </div>
            <ViewButton
              label={card.button_label || 'VIEW'}
              requireAuth={card.require_auth}
              onClick={() => onOpenCard(card)}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="resource-section" className="w-full relative z-10 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 scroll-mt-14 sm:scroll-mt-0">
      <div className="max-w-[1440px] mx-auto space-y-12">
        {publishedSections.map((sec) => {
          const secCards = cards.filter((c) => c.section_id === sec.id && c.is_published);
          if (secCards.length === 0) return null;

          const words = sec.title.split(' ');
          const firstWord = words[0];
          const restWords = words.slice(1).join(' ');

          if (sec.layout_type === 'standalone') {
            return (
              <div key={sec.id} id={`section-${sec.slug}`} className="pcs-section scroll-mt-24">
                <div className="pcs-head pcs-mobile-head">
                  <h2 className="pcs-title">
                    {firstWord} {restWords && <em>{restWords}</em>}
                  </h2>
                  {sec.subtitle && <p className="pcs-desc">{sec.subtitle}</p>}
                </div>
                <div className="pcs-card-wrap flex flex-wrap justify-center gap-8">
                  {secCards.map((card, idx) => renderCard(card, idx, sec.animation_style))}
                </div>
              </div>
            );
          }

          return (
            <div key={sec.id} id={`section-${sec.slug}`}>
              <div className="pcs-section mpc-section">
                <div className="pcs-head">
                  <h2 className="pcs-title">
                    {firstWord} {restWords && <em>{restWords}</em>}
                  </h2>
                  {sec.subtitle && <p className="pcs-desc">{sec.subtitle}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 xl:gap-x-10 gap-y-12 justify-items-center">
                {secCards.map((card, idx) => (
                  <React.Fragment key={card.id}>
                    {idx > 0 && <DiamondDivider />}
                    {renderCard(card, idx, sec.animation_style)}
                  </React.Fragment>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
