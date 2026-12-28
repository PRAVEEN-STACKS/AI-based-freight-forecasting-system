import { useEffect, useState } from 'react'
import { apiFetch } from '../config'
import { t, hiStyle } from '../i18n'

const PORT_META = {
  INPRD:{ name:'Paradip',       nameHi:'पारादीप',       state:'Odisha',         stateHi:'ओडिशा',          maxDraft:17.0, berths:12, annualCap:100, lat:20.317, lon:86.611 },
  INVTZ:{ name:'Visakhapatnam', nameHi:'विशाखापत्तनम', state:'Andhra Pradesh', stateHi:'आंध्र प्रदेश',   maxDraft:14.5, berths:10, annualCap:80,  lat:17.686, lon:83.282 },
  INGVP:{ name:'Gangavaram',    nameHi:'गंगावरम',       state:'Andhra Pradesh', stateHi:'आंध्र प्रदेश',   maxDraft:18.0, berths:8,  annualCap:64,  lat:17.623, lon:83.226 },
  INGPL:{ name:'Gopalpur',      nameHi:'गोपालपुर',      state:'Odisha',         stateHi:'ओडिशा',          maxDraft:12.5, berths:4,  annualCap:20,  lat:19.263, lon:84.893 },
  INDMA:{ name:'Dhamra',        nameHi:'धामरा',          state:'Odisha',         stateHi:'ओडिशा',          maxDraft:16.5, berths:6,  annualCap:50,  lat:20.892, lon:86.879 },
  INHAL:{ name:'Haldia',        nameHi:'हल्दिया',        state:'West Bengal',    stateHi:'पश्चिम बंगाल',   maxDraft:8.5,  berths:9,  annualCap:45,  lat:22.026, lon:88.069 },
  INCHP:{ name:'Chennai',       nameHi:'चेन्नई',         state:'Tamil Nadu',     stateHi:'तमिलनाडु',       maxDraft:14.0, berths:11, annualCap:72,  lat:13.083, lon:80.299 },
}

const NEARBY = {
  INPRD:['INGPL','INDMA','INGVP'], INVTZ:['INGVP','INGPL','INPRD'],
  INGVP:['INVTZ','INGPL','INPRD'], INGPL:['INVTZ','INGVP','INDMA'],
  INDMA:['INPRD','INGPL','INHAL'], INHAL:['INDMA','INPRD','INGPL'],
  INCHP:['INVTZ','INGVP','INGPL'],
}

const VESSEL_DRAFTS = {
  Handymax:11.5, Supramax:12.5, Ultramax:12.8,
  Panamax:13.5, Kamsarmax:13.8, Capesize:18.2,
}

function generateQueue(portId, month) {
  const seed  = portId.charCodeAt(2) + month
  const names = ['MV Sagar Pearl','MV Eastern Star','MV Coal Express','MV India Bulk',
                  'MV Dhamra Spirit','MV Bay Trader','MV Paradip Pride','MV East Wind']
  const types = ['Kamsarmax','Panamax','Supramax','Capesize','Ultramax']
  const origs_en = ['Australia','Indonesia','Mozambique','Russia','USA']
  const origs_hi = ['ऑस्ट्रेलिया','इंडोनेशिया','मोज़ाम्बिक','रूस','यूएसए']
  const count = 3 + (seed % 5)
  return { en: Array.from({ length:count }, (_,i) => ({
    name:  names[(seed+i)%names.length],
    type:  types[(seed+i)%types.length],
    origin:origs_en[(seed+i)%origs_en.length],
    eta:   `+${1+((seed+i)%5)} days`,
    cargo: `${50+((seed+i*7)%120)}k MT`,
    status:i===0?'BERTHING':i===1?'AT ANCHOR':'APPROACHING',
  })), hi: Array.from({ length:count }, (_,i) => ({
    name:  names[(seed+i)%names.length],
    type:  types[(seed+i)%types.length],
    origin:origs_hi[(seed+i)%origs_hi.length],
    eta:   `+${1+((seed+i)%5)} दिन`,
    cargo: `${50+((seed+i*7)%120)}k MT`,
    status:i===0?'BERTHING':i===1?'AT ANCHOR':'APPROACHING',
  })) }
}

function SectionTitle({ children, lang }) {
  return (
    <div style={{ fontSize:12, fontWeight:800, color:'#003087', textTransform:'uppercase',
                  letterSpacing:'0.08em', marginBottom:16, paddingBottom:8,
                  borderBottom:'2px solid #003087', display:'inline-block', ...hiStyle(lang) }}>
      {children}
    </div>
  )
}

const LEVEL_COLOR = { LOW:'#1b5e20', MEDIUM:'#e65100', HIGH:'#b71c1c', CRITICAL:'#7b1fa2' }
const LEVEL_BG    = { LOW:'#e8f5e9', MEDIUM:'#fff8e1', HIGH:'#ffebee', CRITICAL:'#f3e5f5' }
const LEVEL_BRD   = { LOW:'#a5d6a7', MEDIUM:'#ffe082', HIGH:'#ef9a9a', CRITICAL:'#ce93d8' }

export default function PortDashboard({ portId, vesselData, month = 11, onBack, lang = 'en' }) {
  const hs   = hiStyle(lang)
  const port = PORT_META[portId] || PORT_META.INPRD

  const portName  = lang === 'hi' ? port.nameHi  : port.name
  const stateName = lang === 'hi' ? port.stateHi : port.state

  const [intel,   setIntel]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch(`/api/whatif/port-intelligence?month=${month}`)
      .then(d => { setIntel(d.reports.find(r => r.port_id === portId)) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [portId, month])

  const cong        = intel?.congestion || {}
  const weather     = intel?.weather    || {}
  const util        = cong.utilisation_pct || 42
  const waiting     = cong.vessels_waiting || 5
  const avgWait     = cong.avg_wait_days   || 2.5
  const congLevel   = cong.level           || 'MEDIUM'
  const alertLevel  = intel?.alert_level   || 'LOW'
  const aiInsight   = intel?.ai_insight    || 'Port operating normally.'
  const delayCostInr= intel?.delay_cost_inr|| 0

  const vType      = vesselData?.vessel_type || 'Kamsarmax'
  const vDraft     = VESSEL_DRAFTS[vType] || 13.8
  const vDWT       = vesselData?.dwt || 82000
  const compatible = vDraft <= port.maxDraft
  const divertList = !compatible
    ? (NEARBY[portId]||[]).map(id => ({ id, ...PORT_META[id] })).filter(p => p.maxDraft >= vDraft)
    : []

  const queues    = generateQueue(portId, month)
  const queue     = queues[lang] || queues.en
  const hdrColor  = compatible ? '#003087' : '#b71c1c'

  const statusLabel = s => {
    if (s === 'BERTHING')   return t('berthing',   lang)
    if (s === 'AT ANCHOR')  return t('atAnchor',   lang)
    return t('approaching', lang)
  }
  const statusColor = s => s==='BERTHING'?'#1b5e20':s==='AT ANCHOR'?'#e65100':'#0277bd'
  const statusBg    = s => s==='BERTHING'?'#e8f5e9':s==='AT ANCHOR'?'#fff8e1':'#e3f2fd'

  const kpiItems = [
    { l:t('berthsAvailable',lang),  v:`${port.berths}`,      sub:t('totalCapacity',lang),    color:'#003087' },
    { l:t('vesselsWaiting',lang),   v:`${waiting}`,          sub:t('atAnchorApproach',lang), color:waiting>8?'#b71c1c':'#e65100' },
    { l:t('avgWaitTime',lang),      v:`${avgWait}d`,         sub:t('daysToBerth',lang),      color:avgWait>4?'#b71c1c':'#1b5e20' },
    { l:t('berthUtilisation',lang), v:`${util}%`,            sub:t('currentOccupancy',lang), color:util>65?'#b71c1c':'#003087' },
    { l:t('annualCapacity',lang),   v:`${port.annualCap} MT`,sub:t('millionTonnesYear',lang),color:'#003087' },
  ]

  const TABLE_HEADERS = [
    t('vesselName',lang), t('type',lang), t('origin',lang),
    t('cargo',lang), t('eta',lang), t('statusLabel',lang),
  ]

  const portSpecItems = [
    { l:t('maxDraft',lang),   v:`${port.maxDraft}m` },
    { l:t('berths',lang),     v:`${port.berths}` },
    { l:t('annualCap',lang),  v:`${port.annualCap}M MT` },
    { l:t('lightering',lang), v: portId==='INHAL' ? t('lightRequired',lang) : t('lightNotNeeded',lang) },
  ]

  const congStatsItems = [
    { l:t('portCongestion',lang),  v:congLevel,             color:LEVEL_COLOR[congLevel] },
    { l:t('weatherRisk',lang),     v:weather.level||'LOW',  color:weather.level==='HIGH'?'#b71c1c':'#1b5e20' },
    { l:t('delayCost',lang),       v:`₹${(delayCostInr/1e5).toFixed(1)}L`, color:'#e65100' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#f0f2f8', paddingBottom:48 }}>

      {/* Header */}
      <div style={{ background:hdrColor, padding:'14px 32px',
                    display:'flex', alignItems:'center', gap:16 }}>
        <button onClick={onBack}
          style={{ background:'rgba(255,255,255,0.15)', border:'none', color:'white',
                   padding:'7px 16px', borderRadius:6, cursor:'pointer', fontSize:12,
                   fontWeight:600, display:'flex', alignItems:'center', gap:6, ...hs }}>
          {t('backToMap', lang)}
        </button>
        <div style={{ width:1, height:28, background:'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ color:'white', fontWeight:800, fontSize:17, ...hs }}>
            {portName} {t('portDashboard',lang)}
          </div>
          <div style={{ color:'rgba(255,255,255,0.65)', fontSize:11, marginTop:1, ...hs }}>
            {stateName} · {lang==='hi'?'पूर्वी तट भारत':'East Coast India'} · Max Draft {port.maxDraft}m
          </div>
        </div>
        {!compatible ? (
          <div style={{ marginLeft:'auto', background:'rgba(255,255,255,0.15)',
                        padding:'8px 16px', borderRadius:6, border:'1px solid rgba(255,255,255,0.3)' }}>
            <div style={{ color:'#ffcc80', fontSize:10, fontWeight:700, textTransform:'uppercase', ...hs }}>
              {t('divertRequired',lang)}
            </div>
            <div style={{ color:'white', fontSize:12, fontWeight:700, marginTop:2, ...hs }}>
              {t('vesselDraftExceeds',lang).replace('{v}',vDraft).replace('{p}',port.maxDraft)}
            </div>
          </div>
        ) : (
          <div style={{ marginLeft:'auto', background:'rgba(255,255,255,0.1)', padding:'8px 16px', borderRadius:6 }}>
            <div style={{ color:'#C8A84B', fontSize:10, fontWeight:700, textTransform:'uppercase', ...hs }}>
              {t('portStatus',lang)}
            </div>
            <div style={{ color:'white', fontSize:13, fontWeight:800, marginTop:2, ...hs }}>
              {alertLevel} {t('risk',lang)}
            </div>
          </div>
        )}
      </div>
      <div style={{ height:3, background:'linear-gradient(90deg,#C8A84B,#e0c06a,#C8A84B)' }} />

      <div style={{ maxWidth:1100, margin:'28px auto', padding:'0 20px',
                    display:'flex', flexDirection:'column', gap:20 }}>

        {/* KPI row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:14 }}>
          {kpiItems.map(k => (
            <div key={k.l} className="card" style={{ padding:'14px 16px', borderLeft:`4px solid ${k.color}` }}>
              <div style={{ fontSize:9, color:'#6b7a9e', textTransform:'uppercase',
                            letterSpacing:'0.07em', marginBottom:6, ...hs }}>{k.l}</div>
              <div style={{ fontSize:22, fontWeight:900, color:k.color, lineHeight:1 }}>{k.v}</div>
              <div style={{ fontSize:10, color:'#6b7a9e', marginTop:4, ...hs }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Congestion + Compatibility */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          <div className="card" style={{ padding:'20px 24px', overflow:'hidden' }}>
            <SectionTitle lang={lang}>{t('portCongestionStatus',lang)}</SectionTitle>
            <div style={{ background:LEVEL_BG[congLevel]||'#f5f7fc',
                          border:`1px solid ${LEVEL_BRD[congLevel]||'#dde3f4'}`,
                          borderRadius:7, padding:'12px 14px', marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontWeight:800, fontSize:20, color:LEVEL_COLOR[congLevel]||'#003087' }}>
                  {congLevel}
                </span>
                <span style={{ fontSize:12, color:LEVEL_COLOR[congLevel]||'#003087', fontWeight:700, ...hs }}>
                  {util}{t('berthUtil',lang)}
                </span>
              </div>
              <div style={{ fontSize:11, color:'#6b7a9e', marginTop:6 }}>{aiInsight}</div>
            </div>
            <div style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#6b7a9e', marginBottom:5 }}>
                <span style={hs}>{t('berthUtilBar',lang)}</span>
                <span style={{ fontWeight:700, ...hs }}>{util}{t('berthUtilOccupied',lang)}</span>
              </div>
              <div style={{ background:'#e8ecf4', borderRadius:6, height:10, overflow:'hidden' }}>
                <div style={{ height:10, borderRadius:6,
                              background:util>65?'#d32f2f':util>40?'#f57c00':'#2e7d32',
                              width:`${util}%`, transition:'width 0.5s' }} />
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
              {congStatsItems.map(s => (
                <div key={s.l} style={{ background:'#f5f7fc', border:'1px solid #dde3f4',
                                        borderRadius:6, padding:'9px 10px', textAlign:'center' }}>
                  <div style={{ fontSize:9, color:'#6b7a9e', textTransform:'uppercase',
                                letterSpacing:'0.06em', marginBottom:4, ...hs }}>{s.l}</div>
                  <div style={{ fontSize:13, fontWeight:800, color:s.color }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:'20px 24px' }}>
            <SectionTitle lang={lang}>{t('vesselCompatCheck',lang)}</SectionTitle>
            <div style={{ background:compatible?'#e3f2fd':'#ffebee',
                          border:`1px solid ${compatible?'#90caf9':'#ef9a9a'}`,
                          borderRadius:7, padding:'14px 16px', marginBottom:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:11, color:'#6b7a9e', marginBottom:3 }}>
                    {vType} ({vDWT.toLocaleString()} DWT)
                  </div>
                  <div style={{ fontWeight:800, fontSize:16, color:compatible?'#0d47a1':'#b71c1c', ...hs }}>
                    {compatible ? t('compatible2',lang) : t('incompatible2',lang)}
                  </div>
                </div>
                <div style={{ textAlign:'right', fontSize:12 }}>
                  <div style={{ color:'#6b7a9e', ...hs }}>{t('vesselDraftLabel',lang)}</div>
                  <div style={{ fontWeight:800, fontSize:18, color:compatible?'#1b5e20':'#b71c1c' }}>
                    {vDraft}m
                  </div>
                  <div style={{ color:'#6b7a9e', fontSize:11, ...hs }}>
                    {t('portMax',lang)}: {port.maxDraft}m
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {portSpecItems.map(s => (
                <div key={s.l} style={{ background:'#f5f7fc', border:'1px solid #dde3f4', borderRadius:6, padding:'9px 12px' }}>
                  <div style={{ fontSize:9, color:'#6b7a9e', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:3, ...hs }}>{s.l}</div>
                  <div style={{ fontSize:13, fontWeight:700, color:'#003087', ...hs }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vessel queue table */}
        <div className="card" style={{ overflow:'hidden' }}>
          <div style={{ background:'#003087', padding:'12px 20px',
                        display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ color:'white', fontWeight:700, fontSize:12,
                           textTransform:'uppercase', letterSpacing:'0.08em', ...hs }}>
              {t('vesselQueue',lang)}
            </span>
            <span style={{ color:'#C8A84B', fontSize:11, fontWeight:600, ...hs }}>
              {queue.length} {lang==='hi'?'पोत प्रतीक्षारत':'vessels waiting'} · Avg {avgWait}d
            </span>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {TABLE_HEADERS.map(h => (
                  <th key={h} style={{ background:'#f5f7fc', padding:'9px 14px', textAlign:'left',
                                       fontSize:10, fontWeight:700, color:'#6b7a9e',
                                       textTransform:'uppercase', letterSpacing:'0.06em',
                                       borderBottom:'1px solid #dde3f4', ...hs }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {queue.map((v, i) => (
                <tr key={i} style={{ borderBottom:'1px solid #eef1fa',
                                      background:i%2===0?'white':'#fafbff' }}>
                  <td style={{ padding:'10px 14px', fontSize:12, fontWeight:700, color:'#003087' }}>{v.name}</td>
                  <td style={{ padding:'10px 14px', fontSize:12, color:'#1a2340' }}>{v.type}</td>
                  <td style={{ padding:'10px 14px', fontSize:12, color:'#1a2340', ...hs }}>{v.origin}</td>
                  <td style={{ padding:'10px 14px', fontSize:12, color:'#1a2340' }}>{v.cargo}</td>
                  <td style={{ padding:'10px 14px', fontSize:12, fontWeight:600, color:'#003087', ...hs }}>{v.eta}</td>
                  <td style={{ padding:'10px 14px' }}>
                    <span style={{ background:statusBg(v.status), color:statusColor(v.status),
                                   border:`1px solid ${statusColor(v.status)}40`,
                                   padding:'3px 8px', borderRadius:4, fontSize:10, fontWeight:700, ...hs }}>
                      {statusLabel(v.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Auto-Divert */}
        {!compatible && divertList.length > 0 && (
          <div className="card" style={{ overflow:'hidden' }}>
            <div style={{ background:'#e65100', padding:'12px 20px',
                          display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ color:'white', fontWeight:700, fontSize:12,
                             textTransform:'uppercase', letterSpacing:'0.08em', ...hs }}>
                {t('autoDivert',lang)}
              </span>
              <span style={{ color:'rgba(255,255,255,0.8)', fontSize:11, ...hs }}>
                {vType} ({vDraft}m) {t('cannotBerth',lang)} {portName} ({port.maxDraft}m)
              </span>
            </div>
            <div style={{ padding:20, display:'grid',
                          gridTemplateColumns:`repeat(${divertList.length},1fr)`, gap:16 }}>
              {divertList.map(dp => {
                const dpName = lang === 'hi' ? dp.nameHi : dp.name
                return (
                  <div key={dp.id} style={{ background:'white', border:'2px solid #C8A84B',
                                             borderRadius:8, padding:'16px 18px' }}>
                    <div style={{ fontSize:15, fontWeight:800, color:'#003087', marginBottom:6, ...hs }}>{dpName}</div>
                    <div style={{ fontSize:11, color:'#6b7a9e', marginBottom:12, ...hs }}>
                      {lang === 'hi' ? dp.stateHi : dp.state}
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                      {[
                        { l:t('maxDraft',lang), v:`${dp.maxDraft}m`, ok:dp.maxDraft>=vDraft },
                        { l:t('berths',lang),   v:`${dp.berths}`,    ok:true },
                      ].map(s => (
                        <div key={s.l} style={{ background:'#f5f7fc', borderRadius:5, padding:'8px 10px' }}>
                          <div style={{ fontSize:9, color:'#6b7a9e', marginBottom:2, ...hs }}>{s.l}</div>
                          <div style={{ fontSize:13, fontWeight:700, color:s.ok?'#1b5e20':'#b71c1c', ...hs }}>
                            {s.ok ? '✓ ' : ''}{s.v}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop:10, fontSize:11, color:'#1b5e20', fontWeight:600,
                                  background:'#e8f5e9', padding:'5px 10px', borderRadius:4, ...hs }}>
                      {t('compatiblePort',lang)} {vType}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Nearby Port Availability */}
        <div className="card" style={{ overflow:'hidden' }}>
          <div style={{ background:'#003087', padding:'12px 20px',
                        display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ color:'white', fontWeight:700, fontSize:12,
                           textTransform:'uppercase', letterSpacing:'0.08em', ...hs }}>
              {t('nearbyPortAvail',lang)}
            </span>
            <span style={{ color:'#C8A84B', fontSize:11, fontWeight:600, ...hs }}>
              {NEARBY[portId]?.length||0} {t('nearbyPortsAnalysed',lang)}
            </span>
          </div>
          <div style={{ padding:20, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
            {(NEARBY[portId]||[]).map(nearId => {
              const np      = PORT_META[nearId]
              if (!np) return null
              const npName  = lang==='hi' ? np.nameHi : np.name
              const npState = lang==='hi' ? np.stateHi: np.state
              const npCompat= vDraft <= np.maxDraft
              const npLight = nearId === 'INHAL'
              const statusC = npCompat ? '#1b5e20' : '#b71c1c'
              const statusB = npCompat ? '#e8f5e9' : '#ffebee'
              const statusD = npCompat ? '#a5d6a7' : '#ef9a9a'
              const seed    = nearId.charCodeAt(2) + month
              const npUtil  = 20 + (seed%45)
              const npWait  = (1+(seed%4)).toFixed(1)
              const npVess  = 2 + (seed%8)
              const avail   = npUtil < 70

              const nearItems = [
                { l:t('maxDraft',lang),    v:`${np.maxDraft}m`, ok:vDraft<=np.maxDraft },
                { l:t('berths',lang),      v:`${np.berths}`,    ok:true },
                { l:t('vesselsWait',lang), v:`${npVess}`,       ok:npVess<8 },
                { l:t('avgWaitDays',lang), v:`${npWait}d`,      ok:Number(npWait)<3 },
              ]

              return (
                <div key={nearId} style={{ background:'white', border:`2px solid ${statusD}`, borderRadius:9, overflow:'hidden' }}>
                  <div style={{ background:npCompat?'#003087':'#b71c1c', padding:'10px 14px',
                                display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div>
                      <div style={{ color:'white', fontWeight:800, fontSize:13, ...hs }}>{npName}</div>
                      <div style={{ color:'rgba(255,255,255,0.7)', fontSize:10, ...hs }}>{npState}</div>
                    </div>
                    <span style={{ background:'rgba(255,255,255,0.2)', color:'white',
                                   fontSize:9, fontWeight:800, padding:'2px 7px', borderRadius:3, ...hs }}>
                      {npCompat ? t('compatible2',lang) : t('incompatible2',lang)}
                    </span>
                  </div>
                  <div style={{ padding:12 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:10 }}>
                      {nearItems.map(s => (
                        <div key={s.l} style={{ background:'#f5f7fc', border:'1px solid #dde3f4', borderRadius:5, padding:'7px 10px' }}>
                          <div style={{ fontSize:9, color:'#6b7a9e', marginBottom:2, textTransform:'uppercase', letterSpacing:'0.06em', ...hs }}>{s.l}</div>
                          <div style={{ fontSize:12, fontWeight:700, color:s.ok?'#003087':'#b71c1c' }}>{s.v}</div>
                        </div>
                      ))}
                    </div>
                    {/* Berth bar */}
                    <div style={{ marginBottom:10 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, marginBottom:3 }}>
                        <span style={{ color:'#6b7a9e', ...hs }}>{t('berthEfficiency',lang)}</span>
                        <span style={{ fontWeight:700, color:npUtil>65?'#b71c1c':'#1b5e20' }}>{npUtil}%</span>
                      </div>
                      <div style={{ background:'#e8ecf4', borderRadius:4, height:6, overflow:'hidden' }}>
                        <div style={{ height:6, borderRadius:4,
                                      background:npUtil>65?'#d32f2f':npUtil>40?'#f57c00':'#2e7d32',
                                      width:`${npUtil}%` }} />
                      </div>
                    </div>
                    <div style={{ padding:'6px 10px', borderRadius:5, fontSize:11, fontWeight:700,
                                  textAlign:'center', border:`1px solid ${avail?'#a5d6a7':'#ffe082'}`,
                                  background:avail?'#e8f5e9':'#fff8e1', color:avail?'#1b5e20':'#e65100', ...hs }}>
                      {avail ? t('availableBerthsOpen',lang) : t('limitedHighUtil',lang)}
                    </div>
                    {npLight && (
                      <div style={{ marginTop:8, fontSize:10, color:'#e65100', background:'#fff8e1',
                                    border:'1px solid #ffe082', borderRadius:4, padding:'4px 8px', ...hs }}>
                        {t('lightRequiredSagar',lang)}
                      </div>
                    )}
                    {!npCompat && (
                      <div style={{ marginTop:8, fontSize:10, color:'#b71c1c', background:'#ffebee',
                                    border:'1px solid #ef9a9a', borderRadius:4, padding:'4px 8px', ...hs }}>
                        {t('draftExceedsLimit',lang).replace('{v}',vDraft).replace('{p}',np.maxDraft)}
                      </div>
                    )}
                    {npCompat && (
                      <div style={{ marginTop:8, fontSize:10, color:'#1b5e20', background:'#e8f5e9',
                                    border:'1px solid #a5d6a7', borderRadius:4, padding:'4px 8px', ...hs }}>
                        {t('draftCompatible',lang)} {vType}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
