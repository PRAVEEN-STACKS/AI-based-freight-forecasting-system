/**
 * Header — SAIL Government of India style
 *
 * Logo   : Matches image 1 — blue diamond with white arch + "सेल SAIL" text
 *          + "Great Place to Work® Certified FEB 2026–FEB 2027 INDIA" badge
 * Lang   : Matches image 2 — "English | Hindi" pill toggle in top-right,
 *          same style as sail.co.in official website header
 * Nav    : Navy bar with tab navigation + gold underline for active tab
 */

import { t } from '../i18n'

const TABS = [
  { id: 'analyze',   labelKey: 'tabAnalyze'   },
  { id: 'whatif',    labelKey: 'tabWhatif'    },
  { id: 'portintel', labelKey: 'tabPortintel' },
]

// ── SAIL Official Logo — matches image 1 exactly ──────────────────────────────
// Blue rotated square (diamond) with white inner border + white upward arch
// "सेल SAIL" text below in the same weight/style as the official logo
function SailLogo({ size = 56 }) {
  const s = size
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      {/* Diamond icon */}
      <svg width={s} height={s} viewBox="0 0 100 100" fill="none"
           xmlns="http://www.w3.org/2000/svg">
        {/* Outer navy blue diamond */}
        <rect x="14" y="14" width="72" height="72" rx="3"
              fill="#003087" transform="rotate(45 50 50)" />
        {/* White inner diamond border — thin outline inside the blue */}
        <rect x="23" y="23" width="54" height="54" rx="2"
              fill="none" stroke="white" strokeWidth="4"
              transform="rotate(45 50 50)" />
        {/* White upward-pointing chevron / arch — the "house" shape */}
        <polyline points="30,64 50,34 70,64"
                  fill="none" stroke="white" strokeWidth="7"
                  strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* "सेल SAIL" text — matches the official logo typography */}
      <div style={{
        fontWeight: 800,
        fontSize: Math.round(s * 0.22),
        color: '#003087',
        letterSpacing: '0.04em',
        lineHeight: 1,
        fontFamily: '"Arial", sans-serif',
        display: 'flex',
        alignItems: 'baseline',
        gap: 5,
      }}>
        <span style={{ fontFamily: '"Arial Unicode MS", "Noto Sans Devanagari", sans-serif' }}>
          सेल
        </span>
        <span>SAIL</span>
      </div>
    </div>
  )
}

// ── "Great Place to Work" badge — from image 1, top-right of logo group ───────
function GptWBadge() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 4,
      overflow: 'hidden',
      border: '1px solid #ddd',
      width: 72,
      fontSize: 7.5,
      lineHeight: 1.25,
      flexShrink: 0,
      boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
    }}>
      {/* Red top section */}
      <div style={{
        background: '#d32f2f',
        color: 'white',
        fontWeight: 800,
        textAlign: 'center',
        padding: '5px 4px 4px',
        letterSpacing: '0.01em',
      }}>
        <div style={{ fontSize: 9.5, lineHeight: 1.1 }}>Great</div>
        <div style={{ fontSize: 9.5, lineHeight: 1.1 }}>Place</div>
        <div style={{ fontSize: 9.5, lineHeight: 1.1 }}>To</div>
        <div style={{ fontSize: 9.5, lineHeight: 1.1 }}>Work</div>
        <div style={{ fontSize: 8, marginTop: 1 }}>®</div>
      </div>
      {/* Dark blue bottom section */}
      <div style={{
        background: '#003087',
        color: 'white',
        textAlign: 'center',
        padding: '4px 3px 5px',
      }}>
        <div style={{ fontWeight: 800, fontSize: 8, letterSpacing: '0.03em' }}>Certified</div>
        <div style={{ fontSize: 6.5, marginTop: 2, opacity: 0.9 }}>FEB 2026 – FEB 2027</div>
        <div style={{ fontWeight: 700, fontSize: 7, marginTop: 2,
                      background: 'white', color: '#003087',
                      borderRadius: 2, padding: '1px 4px', display: 'inline-block' }}>
          INDIA
        </div>
        <div style={{ fontSize: 6, opacity: 0.7, marginTop: 2 }}>™</div>
      </div>
    </div>
  )
}

// ── Language Switcher — matches image 2 (sail.co.in top-right) ───────────────
// Style: bordered box, two options side by side, active = navy filled, inactive = white
function LangSwitcher({ lang, onLangChange }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'stretch',
      border: '1px solid #003087',
      borderRadius: 3,
      overflow: 'hidden',
      height: 26,
      flexShrink: 0,
    }}>
      {[
        { code: 'en', label: 'English' },
        { code: 'hi', label: 'हिंदी'   },
      ].map(({ code, label }, idx) => {
        const active = lang === code
        return (
          <button
            key={code}
            onClick={() => onLangChange(code)}
            style={{
              padding: '0 11px',
              fontSize: 11,
              fontWeight: active ? 700 : 500,
              border: 'none',
              borderLeft: idx === 1 ? '1px solid #003087' : 'none',
              cursor: 'pointer',
              background: active ? '#003087' : 'white',
              color:      active ? 'white'   : '#003087',
              letterSpacing: '0.02em',
              transition: 'background 0.15s, color 0.15s',
              lineHeight: 1,
              fontFamily: code === 'hi'
                ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                : 'inherit',
            }}
            title={code === 'en' ? 'Switch to English' : 'हिंदी में बदलें'}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

// ── Ashoka Emblem — simplified SVG ────────────────────────────────────────────
function AashokaEmblem({ size = 42 }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 80 88"
         fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="30" r="27" fill="none" stroke="#003087" strokeWidth="2.5" />
      <circle cx="40" cy="30" r="19" fill="none" stroke="#003087" strokeWidth="1.5" />
      <circle cx="40" cy="30" r="4.5" fill="#003087" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * 360) / 24
        const r = (a * Math.PI) / 180
        return (
          <line key={i}
            x1={40 + 5.5  * Math.sin(r)} y1={30 - 5.5  * Math.cos(r)}
            x2={40 + 18   * Math.sin(r)} y2={30 - 18   * Math.cos(r)}
            stroke="#003087" strokeWidth="1.2" />
        )
      })}
      {/* Lions base */}
      <rect x="27" y="56" width="26" height="9"  rx="1.5" fill="#003087" />
      <rect x="29" y="51" width="9"  height="7"  rx="1"   fill="#003087" />
      <rect x="42" y="51" width="9"  height="7"  rx="1"   fill="#003087" />
      <rect x="35" y="48" width="10" height="5"  rx="1"   fill="#003087" />
      <text x="40" y="78" textAnchor="middle" fontSize="7" fontWeight="700"
            fill="#003087" fontFamily="Arial, sans-serif" letterSpacing="0.5">
        SATYAMEVA JAYATE
      </text>
      <text x="40" y="87" textAnchor="middle" fontSize="6" fontWeight="600"
            fill="#6b7a9e"
            fontFamily='"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'>
        सत्यमेव जयते
      </text>
    </svg>
  )
}

function StarSep() {
  return <span style={{ color: '#C8A84B', fontSize: 10, margin: '0 6px' }}>&#9830;</span>
}

// ── Main Header Component ─────────────────────────────────────────────────────
export default function Header({ activeTab, onTabChange, lang, onLangChange }) {
  const today  = new Date()
  const dateEn = today.toLocaleDateString('en-IN', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  })
  const dateHi = today.toLocaleDateString('hi-IN', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  })
  const dateStr = lang === 'hi' ? dateHi : dateEn

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100,
                     boxShadow: '0 2px 12px rgba(0,48,135,0.18)' }}>

      {/* ── TOP WHITE INFO BAR ─────────────────────────────────────────── */}
      <div style={{ background: '#ffffff', borderBottom: '1px solid #dde3f4' }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '10px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 16,
        }}>

          {/* LEFT — SAIL logo (image 1 style: diamond icon + सेल SAIL text + GPTW badge) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Diamond + text */}
            <SailLogo size={52} />

            {/* GPTW badge sits right next to the logo, matching image 1 layout */}
            <GptWBadge />

            {/* Vertical rule */}
            <div style={{ width: 1, height: 56, background: '#dde3f4', marginLeft: 4 }} />

            {/* Organisation name + breadcrumb */}
            <div style={{ paddingLeft: 4 }}>
              <div style={{
                fontWeight: 900, fontSize: 15, color: '#003087',
                lineHeight: 1.2, letterSpacing: '0.01em',
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('sailFullName', lang)}
              </div>
              <div style={{
                fontSize: 11, color: '#6b7a9e', marginTop: 4,
                display: 'flex', alignItems: 'center', flexWrap: 'wrap',
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                <span>{t('ministryOfSteel', lang)}</span>
                <StarSep />
                <span>{t('govtOfIndia', lang)}</span>
                <StarSep />
                <span>{t('freightPlatform', lang)}</span>
              </div>
            </div>
          </div>

          {/* RIGHT — date + Ashoka emblem + ministry badge + language switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>

            {/* Date + system status */}
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: '#003087',
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('intelligentFreight', lang)}
              </div>
              <div style={{ fontSize: 10, color: '#6b7a9e', marginTop: 3 }}>
                {dateStr}
                <StarSep />
                <span style={{ color: '#1b5e20', fontWeight: 600 }}>
                  {t('systemActive', lang)}
                </span>
              </div>
              <div style={{
                fontSize: 10, color: '#6b7a9e', marginTop: 2,
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('eastCoastIndia', lang)}
              </div>
            </div>

            <div style={{ width: 1, height: 52, background: '#dde3f4' }} />

            {/* Ashoka Emblem */}
            <AashokaEmblem size={42} />

            <div style={{ width: 1, height: 52, background: '#dde3f4' }} />

            {/* Ministry badge */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                background: '#003087', color: 'white', fontSize: 9,
                fontWeight: 700, padding: '3px 10px', borderRadius: 3,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('ministryOfSteel', lang)}
              </div>
              <div style={{
                fontSize: 9, color: '#6b7a9e', marginTop: 4,
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('govtOfIndia', lang)}
              </div>
            </div>

            <div style={{ width: 1, height: 52, background: '#dde3f4' }} />

            {/* ── LANGUAGE SWITCHER — styled like image 2 (sail.co.in) ── */}
            <div style={{ display: 'flex', flexDirection: 'column',
                          alignItems: 'center', gap: 4 }}>
              <div style={{ fontSize: 9, color: '#6b7a9e', fontWeight: 600,
                            letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Language / भाषा
              </div>
              <LangSwitcher lang={lang} onLangChange={onLangChange} />
            </div>
          </div>
        </div>
      </div>

      {/* ── NAVY NAVIGATION BAR ────────────────────────────────────────── */}
      <div style={{ background: '#003087' }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 24px',
          display: 'flex', alignItems: 'stretch',
        }}>

          {/* Platform title */}
          <div style={{
            padding: '11px 24px 11px 0',
            borderRight: '1px solid rgba(255,255,255,0.18)',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'center', flexShrink: 0,
          }}>
            <div style={{
              color: 'white', fontWeight: 800, fontSize: 13,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              fontFamily: lang === 'hi'
                ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                : 'inherit',
            }}>
              {t('freightPlatform', lang)}
            </div>
            <div style={{
              color: 'rgba(255,255,255,0.5)', fontSize: 10,
              marginTop: 3, letterSpacing: '0.04em',
              fontFamily: lang === 'hi'
                ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                : 'inherit',
            }}>
              {t('bulkCargo', lang)}
            </div>
          </div>

          {/* Tab navigation */}
          <nav style={{ display: 'flex', alignItems: 'stretch', flex: 1, paddingLeft: 8 }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center',
                  padding: '0 22px', border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600, background: 'transparent',
                  color:        activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.6)',
                  borderBottom: activeTab === tab.id ? '3px solid #C8A84B' : '3px solid transparent',
                  transition:   'color 0.15s',
                  letterSpacing: '0.02em',
                  fontFamily: lang === 'hi'
                    ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                    : 'inherit',
                }}
                onMouseEnter={e => {
                  if (activeTab !== tab.id) e.currentTarget.style.color = 'white'
                }}
                onMouseLeave={e => {
                  if (activeTab !== tab.id) e.currentTarget.style.color = 'rgba(255,255,255,0.6)'
                }}
              >
                {t(tab.labelKey, lang)}
              </button>
            ))}
          </nav>

          {/* Right side — helpline */}
          <div style={{
            display: 'flex', alignItems: 'center', paddingLeft: 24,
            borderLeft: '1px solid rgba(255,255,255,0.18)',
          }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                color: 'rgba(255,255,255,0.5)', fontSize: 9,
                textTransform: 'uppercase', letterSpacing: '0.06em',
                fontFamily: lang === 'hi'
                  ? '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
                  : 'inherit',
              }}>
                {t('helpline', lang)}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11,
                            fontWeight: 700, marginTop: 1 }}>
                1800-345-7695
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gold accent line */}
      <div style={{
        height: 3,
        background: 'linear-gradient(90deg, #C8A84B 0%, #e0c06a 50%, #C8A84B 100%)',
      }} />
    </header>
  )
}
