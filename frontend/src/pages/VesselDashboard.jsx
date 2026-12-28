import { t, hiStyle } from '../i18n'

const ORIGINS_EN = {
  AU:'Newcastle, Australia', ID:'Samarinda, Indonesia',
  US:'Norfolk, United States', MZ:'Maputo, Mozambique', RU:'Taman, Russia',
  BR:'Tubarao, Brazil', ZA:'Richards Bay, South Africa', GA:'Owendo, Gabon',
}
const ORIGINS_HI = {
  AU:'न्यूकैसल, ऑस्ट्रेलिया', ID:'समरिंडा, इंडोनेशिया',
  US:'नॉरफ़ॉक, संयुक्त राज्य', MZ:'मापुतो, मोज़ाम्बिक', RU:'तमान, रूस',
  BR:'तुबाराओ, ब्राज़ील', ZA:'रिचर्ड्स बे, दक्षिण अफ्रीका', GA:'ओवेंडो, गैबॉन',
}
const PORTS_EN = {
  INPRD:'Paradip', INVTZ:'Visakhapatnam', INGVP:'Gangavaram',
  INGPL:'Gopalpur', INDMA:'Dhamra', INHAL:'Haldia', INCHP:'Chennai', INKDL:'Kandla',
}
const PORTS_HI = {
  INPRD:'पारादीप', INVTZ:'विशाखापत्तनम', INGVP:'गंगावरम',
  INGPL:'गोपालपुर', INDMA:'धामरा', INHAL:'हल्दिया', INCHP:'चेन्नई', INKDL:'कांडला',
}
const DIST = { AU:'4,800', ID:'2,200', US:'11,500', MZ:'5,600', RU:'7,200', BR:'9,100', ZA:'7,800', GA:'8,400' }
const TIME_EN = { AU:'15 days', ID:'7 days', US:'35 days', MZ:'17 days', RU:'22 days', BR:'27 days', ZA:'24 days', GA:'26 days' }
const TIME_HI = { AU:'15 दिन', ID:'7 दिन', US:'35 दिन', MZ:'17 दिन', RU:'22 दिन', BR:'27 दिन', ZA:'24 दिन', GA:'26 दिन' }

const CII_COLOR = { A:'#1b5e20', B:'#2e7d32', C:'#f57f17', D:'#e65100', E:'#b71c1c' }
const CII_BG    = { A:'#e8f5e9', B:'#f1f8e9', C:'#fffde7', D:'#fff3e0', E:'#ffebee' }

function HeroCard({ title, value, sub, icon, color, bg, lang }) {
  const hs = hiStyle(lang)
  return (
    <div className="card" style={{ padding:'18px 20px', borderLeft:`4px solid ${color}` }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
        <div style={{ fontSize:10, fontWeight:700, color:'#6b7a9e',
                      textTransform:'uppercase', letterSpacing:'0.08em', ...hs }}>{title}</div>
        <div style={{ width:32, height:32, borderRadius:6, background:bg||`${color}15`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:16, color }}>{icon}</div>
      </div>
      <div style={{ fontSize:22, fontWeight:900, color, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:11, color:'#6b7a9e', marginTop:5, ...hs }}>{sub}</div>
    </div>
  )
}

function SectionTitle({ children, lang }) {
  return (
    <div style={{ fontSize:12, fontWeight:800, color:'#003087', textTransform:'uppercase',
                  letterSpacing:'0.08em', marginBottom:16, paddingBottom:8,
                  borderBottom:'2px solid #003087', display:'inline-block',
                  ...hiStyle(lang) }}>
      {children}
    </div>
  )
}

export default function VesselDashboard({ vesselData, originId, destPortId, vesselPct, onBack, lang = 'en' }) {
  const hs     = hiStyle(lang)
  const v      = vesselData || {}
  const usdInr = 94.35
  const cii    = v.cii_grade || 'C'

  const origName = (lang === 'hi' ? ORIGINS_HI : ORIGINS_EN)[originId] || originId
  const destName = (lang === 'hi' ? PORTS_HI   : PORTS_EN)[destPortId]  || destPortId
  const timeLabel= (lang === 'hi' ? TIME_HI    : TIME_EN)[originId]     || ''

  const fuelMT     = v.fuel_consumption_mt || 540
  const fuelCost   = Math.round(fuelMT * 580)
  const hireCost   = v.total_voyage_cost_usd
    ? Math.round(v.total_voyage_cost_usd - fuelCost - fuelMT * 3.17 * 30)
    : 420000
  const carbonCost = Math.round(fuelMT * 3.17 * 30)
  const totalCost  = v.total_voyage_cost_usd || (fuelCost + hireCost + carbonCost)

  const ciiNote = (cii === 'A' || cii === 'B')
    ? t('ciiExcellent', lang)
    : cii === 'C'
    ? t('ciiAcceptable', lang)
    : t('ciiBelow', lang)

  const costItems = [
    { l: t('vesselHire',  lang), v: hireCost,    color:'#003087', pct: Math.round(hireCost/totalCost*100)    },
    { l: t('bunkerFuel',  lang), v: fuelCost,    color:'#1565c0', pct: Math.round(fuelCost/totalCost*100)    },
    { l: t('carbonLevy',  lang), v: carbonCost,  color:'#0288d1', pct: Math.round(carbonCost/totalCost*100)  },
  ]

  const specItems = [
    { l: t('vesselType', lang),    v: v.vessel_type || 'Kamsarmax' },
    { l: 'DWT',                    v: `${(v.dwt||82000).toLocaleString()} MT` },
    { l: t('voyagesNeeded', lang), v: `${v.voyages_needed||1}` },
    { l: t('speed', lang),         v: '14.0 knots' },
    { l: t('draft', lang),         v: `${v.draft_m||13.8} m` },
    { l: t('fuelType', lang),      v: 'VLSFO (IMO 2020)' },
    { l: t('imoCiiGrade', lang),   v: cii },
    { l: t('garchForecast', lang), v: t('modelBased', lang) },
  ]

  const routeItems = [
    { l: t('originPort', lang),    v: origName },
    { l: t('destination', lang),   v: destName },
    { l: t('totalDistance', lang), v: `${DIST[originId]||'—'} NM` },
    { l: t('sailingTime', lang),   v: timeLabel },
    { l: t('vesselStatus', lang),  v: vesselPct < 100 ? t('inTransit', lang) : t('arrived', lang) },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#f0f2f8', paddingBottom:40 }}>

      {/* Header */}
      <div style={{ background:'#003087', padding:'14px 32px',
                    display:'flex', alignItems:'center', gap:16 }}>
        <button onClick={onBack}
          style={{ background:'rgba(255,255,255,0.15)', border:'none', color:'white',
                   padding:'7px 16px', borderRadius:6, cursor:'pointer', fontSize:12,
                   fontWeight:600, display:'flex', alignItems:'center', gap:6, ...hs }}>
          {t('backToMap', lang)}
        </button>
        <div style={{ width:1, height:28, background:'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ color:'white', fontWeight:800, fontSize:16, ...hs }}>
            {t('vesselDashboard', lang)}
          </div>
          <div style={{ color:'rgba(255,255,255,0.6)', fontSize:11, marginTop:1, ...hs }}>
            {t('inTransitIntel', lang)} · {origName} → {destName}
          </div>
        </div>
        <div style={{ marginLeft:'auto', background:'rgba(255,255,255,0.1)',
                      padding:'6px 16px', borderRadius:6, textAlign:'right' }}>
          <div style={{ color:'#C8A84B', fontSize:11, fontWeight:700, ...hs }}>
            {t('voyageProgress', lang)}
          </div>
          <div style={{ color:'white', fontSize:18, fontWeight:900 }}>{vesselPct}%</div>
        </div>
      </div>
      <div style={{ height:3, background:'linear-gradient(90deg,#C8A84B,#e0c06a,#C8A84B)' }} />

      <div style={{ maxWidth:1100, margin:'28px auto', padding:'0 20px',
                    display:'flex', flexDirection:'column', gap:20 }}>

        {/* Hero KPIs */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:16 }}>
          <HeroCard lang={lang} title={t('vesselType',lang)}  value={v.vessel_type||'Kamsarmax'}
            sub={`${(v.dwt||82000).toLocaleString()} DWT`}       icon="V" color="#003087" />
          <HeroCard lang={lang} title={t('cargoOnBoard',lang)} value={`${(v.cargo_mt||80000).toLocaleString()} MT`}
            sub={`${((v.cargo_mt||80000)/1000).toFixed(0)}k Metric Tonnes`} icon="C" color="#1565c0" />
          <HeroCard lang={lang} title={t('daysAtSea',lang)}    value={`${v.sea_days||14} ${t('days',lang)}`}
            sub={`${lang==='hi'?'कुल यात्रा':'Total voyage'}: ${timeLabel}`} icon="D" color="#0277bd" />
          <HeroCard lang={lang} title={t('imoCiiGrade',lang)}  value={cii}
            sub={t('carbonIntensity',lang)} icon="E" color={CII_COLOR[cii]} bg={CII_BG[cii]} />
        </div>

        {/* Voyage progress */}
        <div className="card" style={{ padding:'20px 24px' }}>
          <SectionTitle lang={lang}>{t('voyageProgressTitle',lang)}</SectionTitle>
          <div style={{ display:'flex', justifyContent:'space-between',
                        fontSize:12, color:'#6b7a9e', marginBottom:8 }}>
            <span style={{ fontWeight:700, color:'#003087', ...hs }}>{origName}</span>
            <span style={{ fontWeight:700, color:'#6b7a9e', ...hs }}>
              {t('enRoute',lang)} — {DIST[originId]||'—'} NM
            </span>
            <span style={{ fontWeight:700, color:'#003087', ...hs }}>{destName}</span>
          </div>
          <div style={{ background:'#e8ecf4', borderRadius:8, height:14, overflow:'hidden', position:'relative' }}>
            <div style={{ height:14, background:'linear-gradient(90deg,#003087,#1565c0)',
                          borderRadius:8, width:`${vesselPct}%`, transition:'width 0.5s', position:'relative' }}>
              <div style={{ position:'absolute', right:0, top:'50%', transform:'translateY(-50%)',
                            width:20, height:20, borderRadius:'50%', background:'#C8A84B',
                            border:'3px solid white', marginRight:-10,
                            display:'flex', alignItems:'center', justifyContent:'center',
                            fontSize:8, fontWeight:800, color:'white' }} />
            </div>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:8, fontSize:11, color:'#6b7a9e' }}>
            <span>0%</span>
            <span style={{ fontWeight:700, color:'#003087', fontSize:13, ...hs }}>
              {vesselPct}{t('complete',lang)}
            </span>
            <span>100%</span>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginTop:20 }}>
            {routeItems.map(s => (
              <div key={s.l} style={{ background:'#f5f7fc', border:'1px solid #dde3f4', borderRadius:6, padding:'10px 12px' }}>
                <div style={{ fontSize:9, color:'#6b7a9e', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:4, ...hs }}>{s.l}</div>
                <div style={{ fontSize:12, fontWeight:700, color:'#003087', ...hs }}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cost breakdown + Vessel specs */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          <div className="card" style={{ padding:'20px 24px' }}>
            <SectionTitle lang={lang}>{t('voyageCostBreakdown',lang)}</SectionTitle>
            <div style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:6 }}>
                <span style={{ fontSize:12, color:'#6b7a9e', ...hs }}>{t('totalVoyageCost',lang)}</span>
                <span style={{ fontSize:22, fontWeight:900, color:'#003087' }}>
                  ${totalCost.toLocaleString()}
                </span>
              </div>
              <div style={{ fontSize:11, color:'#6b7a9e' }}>
                ₹{(totalCost * usdInr / 1_00_000).toFixed(1)} Lakhs @ ₹{usdInr}/USD
              </div>
            </div>
            {costItems.map(b => (
              <div key={b.l} style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:4 }}>
                  <span style={{ color:'#1a2340', fontWeight:600, ...hs }}>{b.l}</span>
                  <span style={{ color:'#003087', fontWeight:700 }}>
                    ${b.v.toLocaleString()} <span style={{ color:'#6b7a9e', fontWeight:400 }}>({b.pct}%)</span>
                  </span>
                </div>
                <div style={{ background:'#e8ecf4', borderRadius:4, height:7, overflow:'hidden' }}>
                  <div style={{ height:7, background:b.color, borderRadius:4, width:`${b.pct}%` }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop:16, paddingTop:12, borderTop:'1px solid #eef1fa' }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12 }}>
                <span style={{ color:'#6b7a9e', ...hs }}>{t('costPerTonne',lang)}</span>
                <span style={{ fontWeight:800, color:'#003087', fontSize:14 }}>
                  ${v.cost_per_tonne||(totalCost/(v.cargo_mt||80000)).toFixed(2)}/MT
                </span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginTop:6 }}>
                <span style={{ color:'#6b7a9e', ...hs }}>{t('fuelConsumption',lang)}</span>
                <span style={{ fontWeight:700, color:'#1a2340' }}>{fuelMT} MT VLSFO</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding:'20px 24px' }}>
            <SectionTitle lang={lang}>{t('vesselSpecifications',lang)}</SectionTitle>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {specItems.map(s => (
                <div key={s.l} style={{ background:'#f5f7fc', border:'1px solid #dde3f4', borderRadius:6, padding:'9px 12px' }}>
                  <div style={{ fontSize:9, color:'#6b7a9e', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:3, ...hs }}>{s.l}</div>
                  <div style={{ fontSize:12, fontWeight:700, color:'#003087', ...hs }}>{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:14, background:CII_BG[cii], border:`1px solid ${CII_COLOR[cii]}40`,
                          borderRadius:7, padding:'12px 14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:11, color:'#6b7a9e', ...hs }}>{t('imoCiiTitle',lang)}</div>
                  <div style={{ fontSize:22, fontWeight:900, color:CII_COLOR[cii], marginTop:2, ...hs }}>
                    {t('ciiGrade',lang)} {cii}
                  </div>
                </div>
                <div style={{ fontSize:11, color:CII_COLOR[cii], maxWidth:160, textAlign:'right', ...hs }}>
                  {ciiNote}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
