import { useEffect, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { t } from '../i18n'

// ── Devanagari font shorthand ─────────────────────────────────────────────────
const HI_FONT = '"Arial Unicode MS","Noto Sans Devanagari",Arial,sans-serif'
const hiStyle = (lang) =>
  lang === 'hi' ? { fontFamily: HI_FONT } : {}

// ── Static option data ────────────────────────────────────────────────────────
const COMMODITY_IDS = ['thermal_coal','coking_coal','iron_ore','limestone','bauxite','manganese_ore']

const ORIGINS = [
  { id:'AU', label:'Australia',    labelHi:'ऑस्ट्रेलिया',  sub:'Newcastle · Hay Point' },
  { id:'ID', label:'Indonesia',    labelHi:'इंडोनेशिया',   sub:'Samarinda · Taboneo'  },
  { id:'US', label:'United States',labelHi:'संयुक्त राज्य',sub:'Norfolk'              },
  { id:'MZ', label:'Mozambique',   labelHi:'मोज़ाम्बिक',   sub:'Maputo · Nacala'      },
  { id:'RU', label:'Russia',       labelHi:'रूस',           sub:'Taman · Ust-Luga'     },
  { id:'BR', label:'Brazil',       labelHi:'ब्राज़ील',      sub:'Tubarao · Itaguai'    },
  { id:'ZA', label:'South Africa', labelHi:'दक्षिण अफ्रीका',sub:'Richards Bay · Saldanha' },
  { id:'GA', label:'Gabon',        labelHi:'गैबॉन',        sub:'Owendo · Port-Gentil' },
]

const PORTS = [
  { id:'INPRD', label:'Paradip',       labelHi:'पारादीप',         state:'Odisha',         stateHi:'ओडिशा',          draft:17.0 },
  { id:'INVTZ', label:'Visakhapatnam', labelHi:'विशाखापत्तनम',  state:'Andhra Pradesh', stateHi:'आंध्र प्रदेश',   draft:14.5 },
  { id:'INGVP', label:'Gangavaram',    labelHi:'गंगावरम',         state:'Andhra Pradesh', stateHi:'आंध्र प्रदेश',   draft:18.0 },
  { id:'INGPL', label:'Gopalpur',      labelHi:'गोपालपुर',        state:'Odisha',         stateHi:'ओडिशा',          draft:12.5 },
  { id:'INDMA', label:'Dhamra',        labelHi:'धामरा',            state:'Odisha',         stateHi:'ओडिशा',          draft:16.5 },
  { id:'INHAL', label:'Haldia',        labelHi:'हल्दिया',          state:'West Bengal',    stateHi:'पश्चिम बंगाल',   draft:8.5  },
  { id:'INCHP', label:'Chennai',       labelHi:'चेन्नई',           state:'Tamil Nadu',     stateHi:'तमिलनाडु',       draft:14.0 },
  { id:'INKDL', label:'Kandla',        labelHi:'कांडला',           state:'Gujarat',        stateHi:'गुजरात',         draft:14.5 },
]

const MONTH_KEYS = [
  'january','february','march','april','may','june',
  'july','august','september','october','november','december',
]

// ── Value alias maps (for Excel import — always English) ──────────────────────
const COMMODITY_ALIASES = {
  'coal':'thermal_coal','thermal coal':'thermal_coal','thermal_coal':'thermal_coal',
  'coking coal':'coking_coal','coking_coal':'coking_coal',
  'iron ore':'iron_ore','iron_ore':'iron_ore','iron':'iron_ore',
  'limestone':'limestone','bauxite':'bauxite',
  'manganese ore':'manganese_ore','manganese_ore':'manganese_ore','manganese':'manganese_ore',
}
const ORIGIN_ALIASES = {
  'australia':'AU','au':'AU','indonesia':'ID','id':'ID',
  'united states':'US','usa':'US','us':'US','mozambique':'MZ','mz':'MZ',
  'russia':'RU','ru':'RU','brazil':'BR','br':'BR',
  'south africa':'ZA','za':'ZA','gabon':'GA','ga':'GA',
}
const PORT_ALIASES = {
  'paradip':'INPRD','inprd':'INPRD',
  'visakhapatnam':'INVTZ','vizag':'INVTZ','invtz':'INVTZ',
  'gangavaram':'INGVP','ingvp':'INGVP','gopalpur':'INGPL','ingpl':'INGPL',
  'dhamra':'INDMA','indma':'INDMA','haldia':'INHAL','inhal':'INHAL',
  'chennai':'INCHP','inchp':'INCHP','kandla':'INKDL','inkdl':'INKDL',
}
const MONTH_MAP = {
  january:1,february:2,march:3,april:4,may:5,june:6,
  july:7,august:8,september:9,october:10,november:11,december:12,
  jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,
}

function parsePeriod(val) {
  if (!val) return {}
  const s = String(val).trim()
  const m1 = s.match(/^([A-Za-z]+)\s+(\d{4})$/)
  if (m1) { const mn = MONTH_MAP[m1[1].toLowerCase()]; if (mn) return { target_month:mn, target_year:Number(m1[2]) } }
  const m2 = s.match(/^(\d{1,2})[\/\-](\d{4})$/)
  if (m2) return { target_month:Number(m2[1]), target_year:Number(m2[2]) }
  if (/^\d+$/.test(s) && Number(s) <= 12) return { target_month:Number(s) }
  return {}
}

function mapRow(row) {
  const get = (...keys) => {
    for (const k of keys) {
      if (row[k] !== undefined && String(row[k]).trim() !== '') return String(row[k]).trim()
    }
    return undefined
  }
  const out = {}
  const comm = get('commodity type','commodity','commodity_type','cargo type','cargo_type')
  if (comm) out.commodity = COMMODITY_ALIASES[comm.toLowerCase()] || comm.toLowerCase().replace(/\s+/g,'_')
  const qty = get('quantity (metric tonnes)','quantity_mt','quantity','qty')
  if (qty) out.quantity_mt = Number(String(qty).replace(/,/g,''))
  const orig = get('origin country','origin_country','origin_id','origin')
  if (orig) out.origin_id = ORIGIN_ALIASES[orig.toLowerCase()] || orig.toUpperCase()
  const dest = get('destination port','destination_port','port_id','port','destination')
  if (dest) out.port_id = PORT_ALIASES[dest.toLowerCase()] || dest.toUpperCase()
  const period = get('required delivery period','required delivery month','delivery_period')
  if (period) { const p = parsePeriod(period); if (p.target_month) { out.target_month = p.target_month; out.target_year = p.target_year || 2026 } }
  const mon = get('month','target_month')
  if (mon && !out.target_month) {
    const p = parsePeriod(mon)
    if (p.target_month) out.target_month = p.target_month
    else if (/^\d+$/.test(mon)) out.target_month = Number(mon)
  }
  const yr = get('year','target_year')
  if (yr && !out.target_year) out.target_year = Number(yr)
  const cont = get('contract duration (months)','contract duration','contract_months','contract_duration','contract')
  if (cont) out.contract_months = Number(String(cont).replace(/[^0-9]/g,''))
  return out
}

// ── Styled helpers — accept lang for font ─────────────────────────────────────
function FieldLabel({ children, lang }) {
  return (
    <label style={{
      display: 'block', fontSize: 10, fontWeight: 700, color: '#003087',
      textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4,
      ...hiStyle(lang),
    }}>
      {children}
    </label>
  )
}

function StyledSelect({ value, onChange, children, lang }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: '100%', border: '1px solid #c4cde3', borderRadius: 5,
        padding: '7px 10px', fontSize: 13, color: '#1a2340',
        background: 'white', outline: 'none', cursor: 'pointer',
        ...hiStyle(lang),
      }}
    >
      {children}
    </select>
  )
}

// ── Row Selector ──────────────────────────────────────────────────────────────
function RowSelector({ rows, onSelect, lang }) {
  const [inputId,  setInputId]  = useState('')
  const [err,      setErr]      = useState('')
  const [activeId, setActiveId] = useState(null)

  const COMM_LABELS_EN = {
    thermal_coal:'Thermal Coal', coking_coal:'Coking Coal', iron_ore:'Iron Ore',
    limestone:'Limestone', bauxite:'Bauxite', manganese_ore:'Manganese Ore',
  }
  const COMM_LABELS_HI = {
    thermal_coal:'ताप कोयला', coking_coal:'कोकिंग कोयला', iron_ore:'लौह अयस्क',
    limestone:'चूना पत्थर', bauxite:'बॉक्साइट', manganese_ore:'मैंगनीज अयस्क',
  }
  const ORIG_LABELS_EN = { AU:'Australia', ID:'Indonesia', US:'USA', MZ:'Mozambique', RU:'Russia', BR:'Brazil', ZA:'South Africa', GA:'Gabon' }
  const ORIG_LABELS_HI = { AU:'ऑस्ट्रेलिया', ID:'इंडोनेशिया', US:'यूएसए', MZ:'मोज़ाम्बिक', RU:'रूस', BR:'ब्राज़ील', ZA:'दक्षिण अफ्रीका', GA:'गैबॉन' }
  const PORT_LABELS_EN = { INPRD:'Paradip', INVTZ:'Visakhapatnam', INGVP:'Gangavaram', INGPL:'Gopalpur', INDMA:'Dhamra', INHAL:'Haldia', INCHP:'Chennai', INKDL:'Kandla' }
  const PORT_LABELS_HI = { INPRD:'पारादीप', INVTZ:'विशाखापत्तनम', INGVP:'गंगावरम', INGPL:'गोपालपुर', INDMA:'धामरा', INHAL:'हल्दिया', INCHP:'चेन्नई', INKDL:'कांडला' }

  const commLabel = id => (lang === 'hi' ? COMM_LABELS_HI[id] : COMM_LABELS_EN[id]) || id
  const origLabel = id => (lang === 'hi' ? ORIG_LABELS_HI[id] : ORIG_LABELS_EN[id]) || id
  const portLabel = id => (lang === 'hi' ? PORT_LABELS_HI[id] : PORT_LABELS_EN[id]) || id

  function selectById(idStr) {
    const id = Number(String(idStr).trim())
    if (!id || isNaN(id)) { setErr(t('enterValidNumber', lang)); return }
    const row = rows.find(r => r.__id === id)
    if (!row) {
      setErr(`${t('availableIds', lang)} ${rows.map(r => r.__id).join(', ')}`)
      return
    }
    setErr('')
    setActiveId(id)
    onSelect(row)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); selectById(inputId) }
  }
  function handleLoadClick(e) { e.preventDefault(); e.stopPropagation(); selectById(inputId) }

  return (
    <div style={{ background:'white', border:'2px solid #003087', borderRadius:8, overflow:'hidden' }}>

      {/* Header bar */}
      <div style={{ background:'#003087', padding:'10px 14px',
                    display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ color:'white', fontWeight:700, fontSize:12,
                      textTransform:'uppercase', letterSpacing:'0.07em', ...hiStyle(lang) }}>
          {t('rowsLoaded', lang).replace('{n}', rows.length)}
        </div>
        <span style={{ background:'#C8A84B', color:'#003087', fontSize:10,
                       fontWeight:800, padding:'2px 8px', borderRadius:3 }}>
          IDs: {rows.map(r => r.__id).join(', ')}
        </span>
      </div>

      {/* ID input */}
      <div style={{ padding:'12px 14px', borderBottom:'1px solid #eef1fa', background:'#eff6ff' }}>
        <div style={{ fontSize:12, fontWeight:600, color:'#003087', marginBottom:8, ...hiStyle(lang) }}>
          {t('typeIdAndLoad', lang)}
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <input
            type="number" min={1}
            placeholder={`Enter ID (${rows.map(r => r.__id).join(', ')})`}
            value={inputId}
            onChange={e => { setInputId(e.target.value); setErr('') }}
            onKeyDown={handleKeyDown}
            onClick={e => e.stopPropagation()}
            style={{ flex:1, border:'2px solid #003087', borderRadius:6,
                     padding:'9px 14px', fontSize:16, fontWeight:800,
                     color:'#003087', outline:'none', textAlign:'center', background:'white' }}
            autoFocus
          />
          <button type="button" onClick={handleLoadClick}
            style={{ background:'#003087', color:'white', border:'none',
                     borderRadius:6, padding:'9px 20px', fontSize:13,
                     fontWeight:700, cursor:'pointer', whiteSpace:'nowrap',
                     letterSpacing:'0.03em', ...hiStyle(lang) }}>
            {t('loadAndRun', lang)}
          </button>
        </div>
        {err && (
          <div style={{ marginTop:6, fontSize:11, color:'#b71c1c', background:'#ffebee',
                        padding:'4px 8px', borderRadius:4, border:'1px solid #ef9a9a',
                        ...hiStyle(lang) }}>
            {err}
          </div>
        )}
      </div>

      {/* Row cards */}
      <div style={{ maxHeight:240, overflowY:'auto', padding:'8px 10px',
                    display:'flex', flexDirection:'column', gap:6 }}>
        {rows.map(row => {
          const isActive = row.__id === activeId
          return (
            <div
              key={row.__id}
              onClick={e => { e.preventDefault(); e.stopPropagation(); setActiveId(row.__id); onSelect(row) }}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
                       background: isActive ? '#e3f2fd' : '#f5f7fc',
                       border: isActive ? '2px solid #003087' : '1px solid #dde3f4',
                       borderRadius:7, cursor:'pointer', transition:'all 0.12s' }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background='#eef1fb'; e.currentTarget.style.borderColor='#90caf9' } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background='#f5f7fc'; e.currentTarget.style.borderColor='#dde3f4' } }}
            >
              {/* ID badge */}
              <div style={{ width:34, height:34, borderRadius:7,
                            background: isActive ? '#003087' : '#e8ecf4',
                            display:'flex', alignItems:'center', justifyContent:'center',
                            color: isActive ? 'white' : '#003087',
                            fontWeight:900, fontSize:14, flexShrink:0,
                            border: isActive ? '2px solid #C8A84B' : '1px solid #c4cde3' }}>
                {row.__id}
              </div>

              {/* Row summary */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:12, color:'#003087', ...hiStyle(lang) }}>
                  {commLabel(row.commodity)}
                  {row.quantity_mt && ` · ${Number(row.quantity_mt).toLocaleString()} MT`}
                </div>
                <div style={{ fontSize:11, color:'#6b7a9e', marginTop:2, ...hiStyle(lang) }}>
                  {origLabel(row.origin_id)} {' → '} {portLabel(row.port_id)}
                  {row.target_month
                    ? ` · ${t(MONTH_KEYS[row.target_month - 1], lang)} ${row.target_year || ''}`
                    : ''}
                  {row.contract_months ? ` · ${row.contract_months}mo` : ''}
                </div>
              </div>

              {/* Status chip */}
              <div style={{ fontSize:10, fontWeight:700, flexShrink:0,
                            color: isActive ? '#1b5e20' : '#003087', ...hiStyle(lang) }}>
                {isActive ? (lang === 'hi' ? 'चल रहा…' : 'Running…') : (lang === 'hi' ? 'क्लिक' : 'Click')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main InputForm ────────────────────────────────────────────────────────────
export default function InputForm({ form, onChange, onSubmit, loading, lang = 'en' }) {
  const set         = (k, v) => onChange(p => ({ ...p, [k]: v }))
  const fileRef     = useRef(null)
  const formRef     = useRef(form)
  const onSubmitRef = useRef(onSubmit)

  const [fileMsg,  setFileMsg]  = useState(null)
  const [fileErr,  setFileErr]  = useState(null)
  const [fileName, setFileName] = useState(null)
  const [allRows,  setAllRows]  = useState(null)

  useEffect(() => { formRef.current     = form     }, [form])
  useEffect(() => { onSubmitRef.current = onSubmit }, [onSubmit])

  function loadRow(row) {
    const { __id, ...fields } = row
    const defaults = {
      commodity:'thermal_coal', quantity_mt:80000, origin_id:'AU',
      port_id:'INPRD', target_month:11, target_year:2026, contract_months:6,
    }
    const merged = { ...defaults, ...formRef.current, ...fields }
    onChange(() => ({ ...merged }))
    setFileMsg(
      lang === 'hi'
        ? `ID ${__id} के लिए विश्लेषण — ${fields.commodity?.replace(/_/g,' ')} — ${fields.origin_id || '?'} → ${fields.port_id || '?'}`
        : `Running analysis for ID ${__id} — ${fields.commodity?.replace(/_/g,' ')} from ${fields.origin_id || '?'} to ${fields.port_id || '?'}`
    )
    setTimeout(() => onSubmitRef.current?.(merged), 200)
  }

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setFileMsg(null); setFileErr(null); setAllRows(null); setFileName(file.name)

    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv','xlsx','xls'].includes(ext)) {
      setFileErr(
        lang === 'hi'
          ? 'यह एक वैध डेटासेट नहीं है। कृपया .csv या .xlsx फ़ाइल अपलोड करें।'
          : 'This is not a valid dataset. Please upload a .csv or .xlsx file.'
      )
      e.target.value = ''; return
    }

    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const workbook = XLSX.read(ev.target.result, { type:'array' })
        const sheet    = workbook.Sheets[workbook.SheetNames[0]]
        const raw      = XLSX.utils.sheet_to_json(sheet, { header:1, defval:'' })

        if (!raw || raw.length < 2) {
          setFileErr(lang === 'hi' ? 'यह एक वैध डेटासेट नहीं है। फ़ाइल में कोई डेटा पंक्ति नहीं है।' : 'This is not a valid dataset. File has no data rows.')
          return
        }

        const KNOWN = ['commodity','quantity','origin','destination','port','delivery','contract','id']
        let hdrIdx = 0
        for (let i = 0; i < Math.min(raw.length - 1, 6); i++) {
          const hits = raw[i].filter(c => KNOWN.some(k => String(c).toLowerCase().includes(k)))
          if (hits.length >= 2) { hdrIdx = i; break }
        }
        const headers = raw[hdrIdx].map(c => String(c).trim().toLowerCase())

        const parsedRows = []
        for (let i = hdrIdx + 1; i < raw.length; i++) {
          const vals = raw[i]
          if (vals.every(v => v === '' || v === null)) continue
          const rowObj = {}
          headers.forEach((h, idx) => { rowObj[h] = String(vals[idx] || '').trim() })
          const mapped = mapRow(rowObj)
          if (Object.keys(mapped).length < 3) continue
          const idVal = rowObj['id'] || rowObj[''] || String(i - hdrIdx)
          mapped.__id = Number(idVal) || (parsedRows.length + 1)
          parsedRows.push(mapped)
        }

        if (parsedRows.length === 0) {
          setFileErr(lang === 'hi' ? 'यह एक वैध डेटासेट नहीं है। कोई वैध डेटा पंक्ति नहीं मिली।' : 'This is not a valid dataset. No valid data rows found.')
          return
        }

        if (parsedRows.length === 1) {
          setFileMsg(lang === 'hi' ? `लोड हो गया: ${file.name} से 1 पंक्ति। विश्लेषण चल रहा है…` : `Loaded: 1 row from ${file.name}. Running analysis…`)
          loadRow(parsedRows[0])
        } else {
          setAllRows(parsedRows)
          setFileMsg(null)
        }
      } catch (err) {
        setFileErr((lang === 'hi' ? 'फ़ाइल पढ़ने में त्रुटि: ' : 'Failed to read file: ') + err.message)
      }
    }
    reader.onerror = () => setFileErr(lang === 'hi' ? 'फ़ाइल नहीं पढ़ी जा सकी। कृपया पुनः प्रयास करें।' : 'Could not read the file. Please try again.')
    reader.readAsArrayBuffer(file)
    e.target.value = ''
  }

  // Commodity option label
  const commLabel = id => lang === 'hi' ? t(id, 'hi') : t(id, 'en')

  // Month option label
  const monthLabel = (idx) => t(MONTH_KEYS[idx], lang)

  return (
    <form
      onSubmit={e => { e.preventDefault(); onSubmit(form) }}
      className="card"
      style={{ overflow:'hidden' }}
    >
      {/* ── Card header ── */}
      <div style={{ background:'#003087', padding:'16px 20px' }}>
        <div style={{ color:'white', fontWeight:700, fontSize:15,
                      letterSpacing:'0.04em', ...hiStyle(lang) }}>
          {t('shipmentAnalysis', lang)}
        </div>
        <div style={{ color:'rgba(255,255,255,0.6)', fontSize:11,
                      marginTop:3, ...hiStyle(lang) }}>
          {t('uploadOrEnter', lang)}
        </div>
      </div>
      <div style={{ height:3, background:'#C8A84B' }} />

      <div style={{ padding:20, display:'flex', flexDirection:'column', gap:16, background:'#f8f9fd' }}>

        {/* ── Upload zone ── */}
        <div style={{ background:'white', border:'2px dashed #c4cde3', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:11, fontWeight:700, color:'#003087',
                        textTransform:'uppercase', letterSpacing:'0.08em',
                        marginBottom:10, ...hiStyle(lang) }}>
            {t('importFromFile', lang)}
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            style={{ cursor:'pointer', background:'#f5f7fc', border:'1px solid #dde3f4',
                     borderRadius:6, padding:'14px 12px', textAlign:'center' }}
            onMouseEnter={e => e.currentTarget.style.background = '#eef1fb'}
            onMouseLeave={e => e.currentTarget.style.background = '#f5f7fc'}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#003087"
                 strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                 style={{ margin:'0 auto 6px', display:'block' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="12" y1="18" x2="12" y2="12"/>
              <polyline points="9 15 12 12 15 15"/>
            </svg>
            <div style={{ fontSize:13, fontWeight:600, color:'#003087', ...hiStyle(lang) }}>
              {fileName ? fileName : t('clickToUpload', lang)}
            </div>
            <div style={{ fontSize:11, color:'#6b7a9e', marginTop:3, ...hiStyle(lang) }}>
              {t('fileFormats', lang)}
            </div>
          </div>

          <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls"
                 style={{ display:'none' }} onChange={handleFile} />

          {fileMsg && (
            <div style={{ marginTop:10, fontSize:12, color:'#1b5e20', background:'#e8f5e9',
                          border:'1px solid #a5d6a7', borderRadius:6, padding:'8px 12px',
                          ...hiStyle(lang) }}>
              {fileMsg}
            </div>
          )}
          {fileErr && (
            <div style={{ marginTop:10, fontSize:12, color:'#b71c1c', background:'#ffebee',
                          border:'1px solid #ef9a9a', borderRadius:6, padding:'8px 12px',
                          whiteSpace:'pre-line', ...hiStyle(lang) }}>
              {fileErr}
            </div>
          )}
        </div>

        {/* ── Row Selector ── */}
        {allRows && (
          <RowSelector rows={allRows} onSelect={row => loadRow(row)} lang={lang} />
        )}

        {/* ── Divider ── */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ flex:1, height:1, background:'#dde3f4' }} />
          <span style={{ fontSize:10, fontWeight:700, color:'#6b7a9e',
                         letterSpacing:'0.06em', ...hiStyle(lang) }}>
            {t('orEnterManually', lang)}
          </span>
          <div style={{ flex:1, height:1, background:'#dde3f4' }} />
        </div>

        {/* ── Commodity ── */}
        <div>
          <FieldLabel lang={lang}>{t('commodityType', lang)}</FieldLabel>
          <StyledSelect value={form.commodity} onChange={v => set('commodity', v)} lang={lang}>
            {COMMODITY_IDS.map(id => (
              <option key={id} value={id}>{commLabel(id)}</option>
            ))}
          </StyledSelect>
        </div>

        {/* ── Quantity ── */}
        <div>
          <FieldLabel lang={lang}>{t('quantityMT', lang)}</FieldLabel>
          <input
            type="number" value={form.quantity_mt} min={10000} max={500000} step={5000}
            onChange={e => set('quantity_mt', Number(e.target.value))}
            style={{ width:'100%', border:'1px solid #c4cde3', borderRadius:5,
                     padding:'7px 10px', fontSize:13, color:'#1a2340',
                     background:'white', outline:'none' }}
          />
          <div style={{ fontSize:11, color:'#6b7a9e', marginTop:4 }}>
            {form.quantity_mt.toLocaleString()} MT
          </div>
        </div>

        {/* ── Origin ── */}
        <div>
          <FieldLabel lang={lang}>{t('originCountry', lang)}</FieldLabel>
          <StyledSelect value={form.origin_id} onChange={v => set('origin_id', v)} lang={lang}>
            {ORIGINS.map(o => (
              <option key={o.id} value={o.id}>
                {lang === 'hi' ? o.labelHi : o.label}
              </option>
            ))}
          </StyledSelect>
          <div style={{ fontSize:11, color:'#6b7a9e', marginTop:4 }}>
            {ORIGINS.find(o => o.id === form.origin_id)?.sub}
          </div>
        </div>

        {/* ── Destination Port ── */}
        <div>
          <FieldLabel lang={lang}>{t('destinationPort', lang)}</FieldLabel>
          <StyledSelect value={form.port_id} onChange={v => set('port_id', v)} lang={lang}>
            {PORTS.map(p => (
              <option key={p.id} value={p.id}>
                {lang === 'hi' ? p.labelHi : p.label}
                {' — '}
                {lang === 'hi' ? p.stateHi : p.state}
                {` (Max Draft ${p.draft}m)`}
              </option>
            ))}
          </StyledSelect>
        </div>

        {/* ── Delivery Period ── */}
        <div>
          <FieldLabel lang={lang}>{t('deliveryPeriod', lang)}</FieldLabel>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            <StyledSelect value={form.target_month} onChange={v => set('target_month', Number(v))} lang={lang}>
              {MONTH_KEYS.map((key, idx) => (
                <option key={idx + 1} value={idx + 1}>{monthLabel(idx)}</option>
              ))}
            </StyledSelect>
            <StyledSelect value={form.target_year} onChange={v => set('target_year', Number(v))} lang={lang}>
              {[2025,2026,2027,2028].map(y => <option key={y} value={y}>{y}</option>)}
            </StyledSelect>
          </div>
        </div>

        {/* ── Contract Duration ── */}
        <div>
          <FieldLabel lang={lang}>{t('contractDuration', lang)}</FieldLabel>
          <StyledSelect value={form.contract_months} onChange={v => set('contract_months', Number(v))} lang={lang}>
            {[1,3,6,9,12,18,24].map(m => (
              <option key={m} value={m}>
                {m === 1
                  ? t('contractMonth',  lang).replace('{n}', m)
                  : t('contractMonths', lang).replace('{n}', m)}
              </option>
            ))}
          </StyledSelect>
        </div>

        {/* ── Submit ── */}
        <div style={{ borderTop:'1px solid #dde3f4', paddingTop:16 }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              width:'100%',
              background: loading ? '#9aafd4' : '#003087',
              color:'white', fontWeight:700, fontSize:14, borderRadius:5,
              padding:'11px 0', border:'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              ...hiStyle(lang),
            }}
          >
            {loading ? (
              <>
                <span style={{
                  width:16, height:16,
                  border:'2px solid rgba(255,255,255,0.3)',
                  borderTopColor:'white', borderRadius:'50%',
                  animation:'spin 0.7s linear infinite', display:'inline-block',
                }} />
                {t('analysing', lang)}
              </>
            ) : (
              t('runAnalysis', lang)
            )}
          </button>
        </div>

      </div>
    </form>
  )
}
