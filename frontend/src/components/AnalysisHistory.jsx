import { useState, useEffect } from 'react'
import { apiFetch } from '../config'
import { t, hiStyle } from '../i18n'

const MONTH_NAMES_EN = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const MONTH_NAMES_HI = ['','जन','फर','मार्च','अप्र','मई','जून','जुल','अग','सित','अक्त','नव','दिस']

const COMM_EN = { thermal_coal:'Thermal Coal', coking_coal:'Coking Coal', iron_ore:'Iron Ore', limestone:'Limestone', bauxite:'Bauxite', manganese_ore:'Manganese Ore' }
const COMM_HI = { thermal_coal:'ताप कोयला', coking_coal:'कोकिंग कोयला', iron_ore:'लौह अयस्क', limestone:'चूना पत्थर', bauxite:'बॉक्साइट', manganese_ore:'मैंगनीज अयस्क' }
const ORIG_EN = { AU:'Australia', ID:'Indonesia', US:'USA', MZ:'Mozambique', RU:'Russia', BR:'Brazil', ZA:'South Africa', GA:'Gabon' }
const ORIG_HI = { AU:'ऑस्ट्रेलिया', ID:'इंडोनेशिया', US:'यूएसए', MZ:'मोज़ाम्बिक', RU:'रूस', BR:'ब्राज़ील', ZA:'दक. अफ्रीका', GA:'गैबॉन' }
const PORT_EN = { INPRD:'Paradip', INVTZ:'Visakhapatnam', INGVP:'Gangavaram', INGPL:'Gopalpur', INDMA:'Dhamra', INHAL:'Haldia', INCHP:'Chennai', INKDL:'Kandla' }
const PORT_HI = { INPRD:'पारादीप', INVTZ:'विशाखापत्तनम', INGVP:'गंगावरम', INGPL:'गोपालपुर', INDMA:'धामरा', INHAL:'हल्दिया', INCHP:'चेन्नई', INKDL:'कांडला' }

const SIGNAL_COLOR = { 'BUY NOW':'#1b5e20', WAIT:'#b71c1c', CAUTION:'#e65100' }
const SIGNAL_BG    = { 'BUY NOW':'#e8f5e9', WAIT:'#ffebee', CAUTION:'#fff8e1' }
const RISK_COLOR   = { LOW:'#1b5e20', MEDIUM:'#e65100', HIGH:'#b71c1c' }

const DB_STAT_KEYS = [
  { dbKey:'analysis_results',   i18nKey:'analysisResults'   },
  { dbKey:'cargo_datasets',     i18nKey:'cargoDatasets'     },
  { dbKey:'voyage_disruptions', i18nKey:'voyageDisruptions' },
  { dbKey:'bdi_snapshots',      i18nKey:'bdiSnapshots'      },
  { dbKey:'port_congestion',    i18nKey:'portCongestionDb'  },
]

export default function AnalysisHistory({ lang = 'en' }) {
  const hs = hiStyle(lang)

  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [stats,   setStats]   = useState(null)
  const [open,    setOpen]    = useState(false)

  useEffect(() => { if (open) loadData() }, [open])

  async function loadData() {
    setLoading(true)
    try {
      const [hist, st] = await Promise.all([
        apiFetch('/api/db/analysis?limit=20'),
        apiFetch('/api/db/stats'),
      ])
      setRecords(hist.results || [])
      setStats(st)
    } catch {}
    finally { setLoading(false) }
  }

  function formatDate(dt) {
    if (!dt) return '—'
    return new Date(dt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day:'2-digit', month:'short', year:'numeric',
      hour:'2-digit', minute:'2-digit', hour12:false,
    })
  }

  const commLabel = id => (lang === 'hi' ? COMM_HI : COMM_EN)[id] || id
  const origLabel = id => (lang === 'hi' ? ORIG_HI : ORIG_EN)[id] || id
  const portLabel = id => (lang === 'hi' ? PORT_HI : PORT_EN)[id] || id
  const monLabel  = n  => n ? ((lang === 'hi' ? MONTH_NAMES_HI : MONTH_NAMES_EN)[n] || '') : '—'

  const COL_KEYS = [
    'colId','colCommodity','colQty','colRoute','colPeriod',
    'colRate','colForecast','colSignal','colVessel','colSaving','colRisk','colSavedAt',
  ]

  return (
    <div className="card" style={{ overflow:'hidden', marginTop:16 }}>

      {/* Collapsible header */}
      <div
        onClick={() => setOpen(o => { if (!o) loadData(); return !o })}
        style={{ background:'#003087', padding:'11px 18px', cursor:'pointer',
                 display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
               stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"/>
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          </svg>
          <span style={{ color:'white', fontWeight:700, fontSize:12,
                         textTransform:'uppercase', letterSpacing:'0.08em', ...hs }}>
            {t('analysisHistoryTitle', lang)}
          </span>
          {stats && (
            <span style={{ background:'#C8A84B', color:'#003087', fontSize:10,
                           fontWeight:800, padding:'2px 8px', borderRadius:3, ...hs }}>
              {stats.analysis_results} {t('recordsSaved', lang)}
            </span>
          )}
        </div>
        <span style={{ color:'rgba(255,255,255,0.7)', fontSize:16 }}>
          {open ? '▲' : '▼'}
        </span>
      </div>

      {open && (
        <div>
          {/* DB stats strip */}
          {stats && (
            <div style={{ background:'#f5f7fc', borderBottom:'1px solid #dde3f4',
                          padding:'8px 18px', display:'flex', flexWrap:'wrap', gap:'8px 28px',
                          alignItems:'center' }}>
              {DB_STAT_KEYS.map(({ dbKey, i18nKey }) => (
                <div key={dbKey}>
                  <span style={{ fontSize:10, color:'#6b7a9e', ...hs }}>
                    {t(i18nKey, lang)}:{' '}
                  </span>
                  <span style={{ fontSize:11, fontWeight:700, color:'#003087' }}>
                    {stats[dbKey]}
                  </span>
                </div>
              ))}
              <div>
                <span style={{ fontSize:10, color:'#6b7a9e', ...hs }}>
                  {t('dbSize', lang)}:{' '}
                </span>
                <span style={{ fontSize:11, fontWeight:700, color:'#003087' }}>
                  {stats.db_size_kb} KB
                </span>
              </div>
              <button onClick={loadData}
                style={{ marginLeft:'auto', background:'#003087', color:'white',
                         border:'none', borderRadius:4, padding:'3px 12px',
                         fontSize:11, fontWeight:600, cursor:'pointer', ...hs }}>
                {t('refresh', lang)}
              </button>
            </div>
          )}

          {loading && (
            <div style={{ padding:'24px', textAlign:'center' }}>
              <div style={{ width:28, height:28, border:'3px solid #dde3f4', borderTopColor:'#003087',
                            borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 8px' }} />
              <div style={{ fontSize:12, color:'#6b7a9e', ...hs }}>{t('loadingDb', lang)}</div>
            </div>
          )}

          {!loading && records.length === 0 && (
            <div style={{ padding:'24px', textAlign:'center', color:'#6b7a9e', fontSize:13, ...hs }}>
              {t('noRecords', lang)}
            </div>
          )}

          {!loading && records.length > 0 && (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                <thead>
                  <tr>
                    {COL_KEYS.map(k => (
                      <th key={k} style={{ background:'#003087', color:'white', padding:'8px 10px',
                                           textAlign:'left', fontSize:10, fontWeight:700,
                                           textTransform:'uppercase', letterSpacing:'0.05em',
                                           whiteSpace:'nowrap', ...hs }}>
                        {t(k, lang)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => {
                    const sig = r.market_signal || '—'
                    return (
                      <tr key={r.id}
                          style={{ borderBottom:'1px solid #eef1fa',
                                   background:i%2===0?'white':'#fafbff' }}>
                        <td style={{ padding:'8px 10px', fontWeight:700, color:'#003087' }}>{r.id}</td>
                        <td style={{ padding:'8px 10px', fontWeight:600, color:'#1a2340',
                                     whiteSpace:'nowrap', ...hs }}>
                          {commLabel(r.commodity)}
                        </td>
                        <td style={{ padding:'8px 10px', color:'#1a2340' }}>
                          {r.quantity_mt ? Number(r.quantity_mt).toLocaleString() : '—'}
                        </td>
                        <td style={{ padding:'8px 10px', whiteSpace:'nowrap' }}>
                          <span style={{ color:'#003087', fontWeight:600, ...hs }}>
                            {origLabel(r.origin_id)}
                          </span>
                          <span style={{ color:'#6b7a9e' }}> → </span>
                          <span style={{ color:'#003087', fontWeight:600, ...hs }}>
                            {portLabel(r.port_id)}
                          </span>
                        </td>
                        <td style={{ padding:'8px 10px', color:'#6b7a9e', whiteSpace:'nowrap' }}>
                          {r.target_month ? `${monLabel(r.target_month)} ${r.target_year}` : '—'}
                        </td>
                        <td style={{ padding:'8px 10px', fontWeight:600, color:'#003087' }}>
                          {r.current_spot_rate ? `$${Number(r.current_spot_rate).toFixed(2)}` : '—'}
                        </td>
                        <td style={{ padding:'8px 10px', color:'#1b5e20', fontWeight:600 }}>
                          {r.forecast_rate ? `$${Number(r.forecast_rate).toFixed(2)}` : '—'}
                        </td>
                        <td style={{ padding:'8px 10px' }}>
                          <span style={{
                            background:SIGNAL_BG[sig]   || '#f5f7fc',
                            color:     SIGNAL_COLOR[sig] || '#6b7a9e',
                            padding:'2px 7px', borderRadius:4,
                            fontSize:10, fontWeight:700, whiteSpace:'nowrap',
                          }}>
                            {sig}
                          </span>
                        </td>
                        <td style={{ padding:'8px 10px', whiteSpace:'nowrap', color:'#1a2340' }}>
                          {r.vessel_type || '—'}
                          {r.vessel_cii_grade ? ` (${r.vessel_cii_grade})` : ''}
                        </td>
                        <td style={{ padding:'8px 10px', fontWeight:700, color:'#1b5e20', whiteSpace:'nowrap' }}>
                          {r.total_saving_inr ? `Rs.${(r.total_saving_inr/1e5).toFixed(1)}L` : '—'}
                        </td>
                        <td style={{ padding:'8px 10px' }}>
                          <span style={{ color:RISK_COLOR[r.risk_level]||'#6b7a9e',
                                         fontWeight:700, fontSize:11 }}>
                            {r.risk_level || '—'}
                          </span>
                        </td>
                        <td style={{ padding:'8px 10px', color:'#6b7a9e', fontSize:11, whiteSpace:'nowrap' }}>
                          {formatDate(r.created_at)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
