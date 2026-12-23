import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { House, Search, Users, Siren, FolderLock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BRAND } from '../config/brand';
import { POLICY_DOCUMENTS } from '../data/policiesCatalog';
import { HEALTH_TILES, LIFE_STAGES, Icon } from './HealthSakhiSections';
import PreSearchConsentModal from './PreSearchConsentModal';
import { APP_TEXT } from './appPreviewText';
import './AppPreview.css';

// Phone app preview from the HealthSakhi web + app design (v4).
// Screens: onboarding → terms → who it is for → app home. Tiles, search and links
// open the site's existing routes; the preview itself stores nothing.

const LEGAL_TABS = [
  { id: 'medical-disclaimer', label: 'tabDisclaimer' },
  { id: 'terms-of-use', label: 'tabTerms' },
  { id: 'privacy-policy', label: 'tabPrivacy' },
];

const Lotus = () => <img className="hsapp-lotus" src="/assets/healthsakhi/lotus.png" width="89" height="89" alt="" />;

export default function AppPreview({ onSelectCategory, onSearch, onNavigate, onOpenPolicies }) {
  const { t, tx, txd } = useLanguage();
  const text = txd(APP_TEXT);
  const [screen, setScreen] = useState('onboard');
  const [policyId, setPolicyId] = useState(LEGAL_TABS[0].id);
  const [checks, setChecks] = useState(() => text.checks.map(() => false));
  const [person, setPerson] = useState(null);
  const [appleNote, setAppleNote] = useState(false);
  const [query, setQuery] = useState('');
  const [askConsent, setAskConsent] = useState(false);
  const scrollRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [screen]);

  const openCategory = (id, title) => onSelectCategory({ id, title, name: title });
  const openTile = (key) => {
    const tile = HEALTH_TILES.find((item) => item.key === key);
    openCategory(tile.categoryId, t('landing', `tile_${key}`, tile.title));
  };

  // Same consent rule as the website search box.
  const handleSearch = (e) => {
    e.preventDefault();
    const value = query.trim();
    if (!value) return;
    let hasConsent = false;
    try {
      hasConsent = sessionStorage.getItem('healthsakhi_ai_consent_ack') === 'true';
    } catch {
      hasConsent = false;
    }
    if (hasConsent) onSearch(value);
    else setAskConsent(true);
  };

  const focusSearch = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    searchRef.current?.focus({ preventScroll: true });
  };

  const policy = txd(POLICY_DOCUMENTS.find((doc) => doc.id === policyId));

  return (
    <aside className="hsapp" aria-label={text.region}>
      <div className="hsapp-screen" ref={scrollRef} tabIndex={0} role="region" aria-label={text.region}>
        <div className="hsapp-status" aria-hidden="true" dir="ltr">
          <span>9:41</span>
          <span>▰ ▰ ◇ ▮</span>
        </div>

        {screen === 'onboard' && (
          <section className="hsapp-view hsapp-onboard">
            <Lotus />
            <h2 className="hsapp-name">{BRAND.name.toUpperCase()}</h2>
            <p className="hsapp-tag">{tx(BRAND.tagline)}</p>
            <p className="hsapp-family">
              {text.companion}
              <br />
              <strong>{text.free}</strong>
            </p>
            <img className="hsapp-women" src="/assets/healthsakhi/app-women.png" width="379" height="286" alt={text.womenAlt} />
            <h3 className="hsapp-what-title">{text.whatTitle}</h3>
            <p className="hsapp-what">{text.what}</p>
            <div className="hsapp-warning">
              <strong>{text.disclaimerTitle}</strong>
              <br />
              {text.disclaimer}
            </div>
            <button type="button" className="hsapp-primary" onClick={() => setScreen('legal')}>{text.start}</button>
            <button type="button" className="hsapp-auth" onClick={() => onNavigate('/login')}>{text.google}</button>
            <button type="button" className="hsapp-auth is-dark" onClick={() => setAppleNote(true)}>{text.apple}</button>
            <p className="hsapp-note" role="status">{appleNote ? text.appleSoon : text.previewNote}</p>
          </section>
        )}

        {screen === 'legal' && (
          <section className="hsapp-view hsapp-legal">
            <div className="hsapp-head">
              <button type="button" className="hsapp-back" onClick={() => setScreen('onboard')} aria-label={text.back}>‹</button>
              <h3>{text.legalTitle}</h3>
            </div>
            <div className="hsapp-intro">
              <strong>{text.before}</strong>
              <br />
              {text.beforeBody}
            </div>
            <div className="hsapp-tabs">
              {LEGAL_TABS.map((tab) => (
                <button key={tab.id} type="button" aria-pressed={policyId === tab.id} onClick={() => setPolicyId(tab.id)}>
                  {text[tab.label]}
                </button>
              ))}
            </div>
            <div className="hsapp-policy" key={policyId} tabIndex={0} role="region" aria-label={tx(policy?.title)}>
              <p>{tx(policy?.summary)}</p>
              {policy?.sections.map((section) => (
                <React.Fragment key={section.heading}>
                  <h4>{tx(section.heading)}</h4>
                  <p>{tx(section.body)}</p>
                </React.Fragment>
              ))}
            </div>
            <div className="hsapp-checks">
              {text.checks.map((label, index) => (
                <label key={label}>
                  <input
                    type="checkbox"
                    checked={checks[index]}
                    onChange={(e) => setChecks((prev) => prev.map((v, i) => (i === index ? e.target.checked : v)))}
                  />
                  <span>{tx(label)}</span>
                </label>
              ))}
            </div>
            <p className="hsapp-note">{text.notSaved}</p>
            <button type="button" className="hsapp-primary" disabled={!checks.every(Boolean)} onClick={() => setScreen('personal')}>
              {text.accept}
            </button>
          </section>
        )}

        {screen === 'personal' && (
          <section className="hsapp-view hsapp-personal">
            <div className="hsapp-head">
              <button type="button" className="hsapp-back" onClick={() => setScreen('legal')} aria-label={text.back}>‹</button>
              <h3>{text.personalTitle}</h3>
            </div>
            <p>{text.who}</p>
            <div className="hsapp-choices">
              {text.people.map((label, index) => (
                <button key={label} type="button" aria-pressed={person === index} onClick={() => setPerson(index)}>{tx(label)}</button>
              ))}
            </div>
            <button type="button" className="hsapp-primary" onClick={() => setScreen('home')}>{text.next}</button>
            <button type="button" className="hsapp-plain" onClick={() => setScreen('home')}>{text.skip}</button>
            <p>{text.notSaved}</p>
          </section>
        )}

        {screen === 'home' && (
          <>
            <section className="hsapp-view hsapp-home">
              <div className="hsapp-top">
                <div className="hsapp-brand">
                  <Lotus />
                  <span>
                    <b>{tx(BRAND.name)}</b>
                    <small>{tx(BRAND.tagline)}</small>
                  </span>
                  <Lotus />
                </div>
                <button type="button" className="hsapp-plain" onClick={() => onNavigate('/user/dashboard')}>{text.menu}</button>
              </div>
              <div className="hsapp-entry">
                {text.educationOnly} · <button type="button" onClick={() => onOpenPolicies('medical-disclaimer')}>{text.tabDisclaimer}</button>
              </div>
              <div className="hsapp-hero">
                <h3>
                  <span>{t('landing', 'heroLine1', 'Family Health')}</span>
                  <span>{t('landing', 'heroLine2', 'Made Simple.')}</span>
                </h3>
                <p>{t('landing', 'trustLine', 'Doctor-created · Science-based · AI-assisted')}</p>
                <form className="hsapp-search" onSubmit={handleSearch}>
                  <input
                    ref={searchRef}
                    type="search"
                    required
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={text.question}
                    aria-label={text.question}
                    autoComplete="off"
                  />
                  <button type="submit" className="hsapp-primary">{t('landing', 'searchButton', 'Search')}</button>
                </form>
              </div>
              <div className="hsapp-content">
                <h3>{t('landing', 'exploreTitle', 'Explore Your Health')}</h3>
                <div className="hsapp-grid">
                  {HEALTH_TILES.map((tile) => (
                    <button
                      key={tile.key}
                      type="button"
                      className={`hsapp-tile${tile.emergency ? ' is-emergency' : ''}`}
                      style={{ backgroundColor: tile.bg }}
                      onClick={() => openTile(tile.key)}
                    >
                      <Icon>{tile.icon}</Icon>
                      <strong>{t('landing', `tile_${tile.key}`, tile.title)}</strong>
                    </button>
                  ))}
                </div>
                <h3 style={{ marginTop: 15 }}>{text.stages}</h3>
                <div className="hsapp-ages">
                  {LIFE_STAGES.map((stage) => {
                    const title = t('landing', `stage_${stage.key}`, stage.title);
                    return (
                      <button key={stage.key} type="button" className="hsapp-age" onClick={() => openCategory(stage.categoryId, title)}>
                        <img src={stage.img} alt="" loading="lazy" />
                        <strong>{title}</strong>
                      </button>
                    );
                  })}
                </div>
                <div className="hsapp-founder">
                  <img src="/assets/healthsakhi/dr-pratap-founder.jpg" alt={tx("Dr. Pratap Madhukar")} loading="lazy" />
                  <div>
                    <h3>{t('landing', 'videoTitle', '1 Minute with Founder & HealthSakhi')}</h3>
                    <button
                      type="button"
                      className="hsapp-primary"
                      onClick={() => document.getElementById('founder-audio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    >
                      {text.listen}
                    </button>
                  </div>
                </div>
              </div>
              <div className="hsapp-links">
                {LEGAL_TABS.map((tab) => (
                  <button key={tab.id} type="button" onClick={() => onOpenPolicies(tab.id)}>{text[tab.label]}</button>
                ))}
              </div>
            </section>
            <nav className="hsapp-nav" aria-label={text.region}>
              <button type="button" onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}><House aria-hidden="true" />{text.home}</button>
              <button type="button" onClick={focusSearch}><Search aria-hidden="true" />{text.ask}</button>
              <button type="button" onClick={() => openTile('family')}><Users aria-hidden="true" />{text.family}</button>
              <button type="button" onClick={() => openTile('emergency')}><Siren aria-hidden="true" />{text.emergency}</button>
              <button type="button" onClick={() => onNavigate('/user/dashboard')}><FolderLock aria-hidden="true" />{text.locker}</button>
            </nav>
          </>
        )}
      </div>

      {/* In <body>, so the site header can never sit on top of it. */}
      {askConsent &&
        createPortal(
          <PreSearchConsentModal
            isOpen
            onCancel={() => setAskConsent(false)}
            onOpenPolicies={onOpenPolicies}
            onConfirm={() => {
              setAskConsent(false);
              onSearch(query.trim());
            }}
          />,
          document.body
        )}
    </aside>
  );
}
