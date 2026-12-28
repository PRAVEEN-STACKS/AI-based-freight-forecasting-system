import { useState } from 'react'
import Header           from './components/Header'
import InputForm        from './components/InputForm'
import ResultsPanel     from './components/ResultsPanel'
import WhatIfStudio     from './components/WhatIfStudio'
import PortIntelligence from './components/PortIntelligence'
import VesselDashboard  from './pages/VesselDashboard'
import PortDashboard    from './pages/PortDashboard'
import AnalysisHistory  from './components/AnalysisHistory'
import { apiFetch }     from './config'
import { t, hiStyle }   from './i18n'

const DEFAULT_FORM = {
  commodity:'thermal_coal', quantity_mt:80000,
  origin_id:'AU', port_id:'INPRD',
  target_month:11, target_year:2026, contract_months:6,
}

const VESSEL_DRAFTS = {
  Handymax:11.5, Supramax:12.5, Ultramax:12.8,
  Panamax:13.5, Kamsarmax:13.8, Capesize:18.2,
}

export default function App() {
  const [lang,      setLang]      = useState('en')   // 'en' | 'hi'
  const [tab,       setTab]       = useState('analyze')
  const [form,      setForm]      = useState(DEFAULT_FORM)
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const [subPage,   setSubPage]   = useState(null)
  const [vesselPct, setVesselPct] = useState(0)

  async function handleAnalyze(formData) {
    setLoading(true); setError(null); setResult(null); setSubPage(null)
    try {
      setResult(await apiFetch('/api/analyze', { method:'POST', body:JSON.stringify(formData) }))
    } catch (e) {
      setError(e.message || 'Failed to connect. Ensure backend is running on port 8000.')
    } finally { setLoading(false) }
  }

  // ── Sub-pages ───────────────────────────────────────────────────────────────
  if (subPage?.type === 'vessel' && result) {
    const v = result.vessel_recommendation
    return (
      <VesselDashboard
        vesselData={{ ...v, cargo_mt:form.quantity_mt, draft_m:VESSEL_DRAFTS[v.vessel_type]||13.8 }}
        originId={form.origin_id}
        destPortId={form.port_id}
        vesselPct={vesselPct}
        onBack={() => setSubPage(null)}
        lang={lang}
      />
    )
  }
  if (subPage?.type === 'port') {
    const v = result?.vessel_recommendation
    return (
      <PortDashboard
        portId={subPage.portId}
        vesselData={v ? { ...v, cargo_mt:form.quantity_mt, draft_m:VESSEL_DRAFTS[v.vessel_type]||13.8 } : null}
        month={form.target_month}
        onBack={() => setSubPage(null)}
        lang={lang}
      />
    )
  }

  const hs = hiStyle(lang)

  return (
    <div style={{ minHeight:'100vh', background:'#f0f2f8' }}>
      <Header
        activeTab={tab}
        onTabChange={newTab => { setTab(newTab); setSubPage(null) }}
        lang={lang}
        onLangChange={setLang}
      />

      <main style={{ maxWidth:1280, margin:'0 auto', padding:'28px 16px' }}>

        {/* ── Page title bar ── */}
        <div style={{ background:'white', border:'1px solid #dde3f4', borderRadius:8,
                      padding:'14px 20px', marginBottom:24,
                      display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontWeight:700, fontSize:16, color:'#003087', ...hs }}>
              {tab==='analyze'   && t('freightAnalysis', lang)}
              {tab==='whatif'    && t('whatIfTitle',     lang)}
              {tab==='portintel' && t('portIntelTitle',  lang)}
            </div>
            <div style={{ fontSize:12, color:'#6b7a9e', marginTop:3, ...hs }}>
              {tab==='analyze'   && t('subtitleAnalyze',   lang)}
              {tab==='whatif'    && t('subtitleWhatif',    lang)}
              {tab==='portintel' && t('subtitlePortintel', lang)}
            </div>
          </div>
          <div style={{ fontSize:11, color:'#6b7a9e', background:'#f5f7fc',
                        border:'1px solid #dde3f4', padding:'4px 12px', borderRadius:4, ...hs }}>
            {t('sailMinistry', lang)}
          </div>
        </div>

        {/* ── Freight Analysis tab ── */}
        {tab === 'analyze' && (
          <div style={{ display:'grid', gridTemplateColumns:'clamp(320px,30%,400px) 1fr',
                        gap:24, alignItems:'start' }}>
            <div style={{ position:'sticky', top:96 }}>
              <InputForm
                form={form}
                onChange={setForm}
                onSubmit={handleAnalyze}
                loading={loading}
                lang={lang}
              />
            </div>
            <div>
              {error   && <ErrorBanner msg={error} />}
              {loading && <LoadingCard lang={lang} />}
              {result  && !loading && (
                <ResultsPanel
                  result={result}
                  onVesselClick={() => setSubPage({ type:'vessel' })}
                  onPortClick={portId => setSubPage({ type:'port', portId })}
                  onVesselPctChange={setVesselPct}
                  lang={lang}
                />
              )}
              {!result && !loading && !error && <WelcomeCard lang={lang} />}
              <AnalysisHistory lang={lang} />
            </div>
          </div>
        )}

        {tab === 'whatif'    && <WhatIfStudio     defaultForm={form} lang={lang} />}
        {tab === 'portintel' && <PortIntelligence defaultMonth={form.target_month} lang={lang} />}
      </main>
    </div>
  )
}

// ── Error banner ──────────────────────────────────────────────────────────────
function ErrorBanner({ msg }) {
  return (
    <div style={{ background:'#fff0f0', border:'1px solid #f5a0a0', borderRadius:8,
                  padding:'14px 18px', color:'#b71c1c', fontSize:13, marginBottom:16 }}>
      {msg}
    </div>
  )
}

// ── Loading card ──────────────────────────────────────────────────────────────
function LoadingCard({ lang = 'en' }) {
  const hs = hiStyle(lang)
  return (
    <div className="card" style={{ padding:'60px 20px', textAlign:'center' }}>
      <div style={{ width:40, height:40, border:'4px solid #dde3f4', borderTopColor:'#003087',
                    borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 16px' }} />
      <p style={{ color:'#6b7a9e', fontSize:14, margin:0, ...hs }}>
        {t('runningAllEngines', lang)}
      </p>
      <p style={{ color:'#b0bbd4', fontSize:12, marginTop:6, ...hs }}>
        {t('analysisEngines', lang)}
      </p>
    </div>
  )
}

// ── Welcome card ──────────────────────────────────────────────────────────────
const FEATURE_CHIPS = [
  'chipForecast','chipSignal','chipVessel',
  'chipPort','chipContract','chipRisk','chipSavings',
]

function WelcomeCard({ lang = 'en' }) {
  const hs   = hiStyle(lang)
  const isHi = lang === 'hi'
  return (
    <div className="card" style={{ padding:'48px 32px', textAlign:'center' }}>
      <div style={{ width:56, height:56, background:'#003087', borderRadius:8,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    margin:'0 auto 18px' }}>
        <svg width="34" height="34" viewBox="0 0 100 100" fill="none">
          <rect x="14" y="14" width="72" height="72" rx="3"
                fill="white" opacity="0.15" transform="rotate(45 50 50)" />
          <rect x="23" y="23" width="54" height="54" rx="2"
                fill="none" stroke="white" strokeWidth="5"
                transform="rotate(45 50 50)" />
          <polyline points="30,64 50,34 70,64"
                    fill="none" stroke="white" strokeWidth="7"
                    strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h3 style={{ fontSize:17, fontWeight:700, color:'#003087', marginBottom:8, ...hs }}>
        {t('welcomeTitle', lang)}
      </h3>

      <p style={{ color:'#6b7a9e', fontSize:13, lineHeight:1.8,
                  maxWidth:440, margin:'0 auto 20px', ...hs }}>
        {isHi ? (
          <>
            बाईं ओर शिपमेंट पैरामीटर दर्ज करें — या CSV / Excel फ़ाइल अपलोड करें — फिर{' '}
            <strong style={{ color:'#003087' }}>विश्लेषण चलाएं</strong> क्लिक करें।
          </>
        ) : (
          <>
            Enter shipment parameters on the left — or upload a CSV / Excel file — then click{' '}
            <strong style={{ color:'#003087' }}>Run Analysis</strong>{' '}
            to receive AI-powered freight forecasts, vessel recommendations, and cost savings.
          </>
        )}
      </p>

      <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center' }}>
        {FEATURE_CHIPS.map(key => (
          <span key={key} style={{ background:'#f0f3fb', border:'1px solid #dde3f4', color:'#6b7a9e',
                                   fontSize:11, padding:'4px 10px', borderRadius:4, ...hs }}>
            {t(key, lang)}
          </span>
        ))}
      </div>
    </div>
  )
}
