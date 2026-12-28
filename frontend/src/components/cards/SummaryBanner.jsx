import { t, hiStyle } from '../../i18n'

const COM_LBL_EN = { thermal_coal:'Thermal Coal', coking_coal:'Coking Coal', iron_ore:'Iron Ore', limestone:'Limestone', bauxite:'Bauxite', manganese_ore:'Manganese Ore' }
const COM_LBL_HI = { thermal_coal:'ताप कोयला', coking_coal:'कोकिंग कोयला', iron_ore:'लौह अयस्क', limestone:'चूना पत्थर', bauxite:'बॉक्साइट', manganese_ore:'मैंगनीज अयस्क' }
const ORI_LBL_EN = { AU:'Australia', ID:'Indonesia', US:'United States', MZ:'Mozambique', RU:'Russia', BR:'Brazil', ZA:'South Africa', GA:'Gabon' }
const ORI_LBL_HI = { AU:'ऑस्ट्रेलिया', ID:'इंडोनेशिया', US:'संयुक्त राज्य', MZ:'मोज़ाम्बिक', RU:'रूस', BR:'ब्राज़ील', ZA:'दक्षिण अफ्रीका', GA:'गैबॉन' }
const PRT_LBL_EN = { INPRD:'Paradip', INVTZ:'Visakhapatnam', INGVP:'Gangavaram', INGPL:'Gopalpur', INDMA:'Dhamra', INHAL:'Haldia', INCHP:'Chennai', INKDL:'Kandla' }
const PRT_LBL_HI = { INPRD:'पारादीप', INVTZ:'विशाखापत्तनम', INGVP:'गंगावरम', INGPL:'गोपालपुर', INDMA:'धामरा', INHAL:'हल्दिया', INCHP:'चेन्नई', INKDL:'कांडला' }

const SIG = {
  'BUY NOW': { bg:'#003087', text:'white', dot:'#22c55e' },
  'WAIT':    { bg:'#b71c1c', text:'white', dot:'#ef5350' },
  'CAUTION': { bg:'#e65100', text:'white', dot:'#ffa726' },
}

export default function SummaryBanner({ input, signal, seasonal, lang = 'en' }) {
  const cfg    = SIG[signal.signal] || SIG['CAUTION']
  const hs     = hiStyle(lang)
  const comLbl = (lang === 'hi' ? COM_LBL_HI : COM_LBL_EN)[input.commodity] || input.commodity
  const oriLbl = (lang === 'hi' ? ORI_LBL_HI : ORI_LBL_EN)[input.origin_id] || input.origin_id
  const prtLbl = (lang === 'hi' ? PRT_LBL_HI : PRT_LBL_EN)[input.port_id]   || input.port_id

  return (
    <div className="card" style={{ overflow:'hidden', marginBottom:20 }}>
      <div style={{ background:'#003087', padding:'12px 20px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ color:'white', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', ...hs }}>
          {t('analysisSummary', lang)}
        </span>
        <span style={{ color:'#C8A84B', fontSize:11, ...hs }}>{t('ministryOfSteel', lang)}</span>
      </div>
      <div style={{ height:3, background:'#C8A84B' }} />

      <div style={{ padding:'16px 20px', display:'flex', flexWrap:'wrap', alignItems:'center',
                    justifyContent:'space-between', gap:16, background:'#f8f9fd' }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:'#003087', ...hs }}>
            {input.quantity_mt.toLocaleString()} MT &nbsp;·&nbsp; {comLbl}
          </div>
          <div style={{ fontSize:13, color:'#6b7a9e', marginTop:5, ...hs }}>
            <strong style={{ color:'#1a2340' }}>{oriLbl}</strong>
            &nbsp;→&nbsp;
            <strong style={{ color:'#1a2340' }}>{prtLbl}</strong>
            &nbsp;·&nbsp; {input.period}
            &nbsp;·&nbsp; {input.contract_months}{t('contract', lang)}
            &nbsp;·&nbsp; {input.route_distance_nm.toLocaleString()} NM
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:10 }}>
            {seasonal.peak_demand && (
              <span style={{ fontSize:11, background:'#fff3e0', color:'#e65100',
                             border:'1px solid #ffcc80', padding:'3px 10px', borderRadius:20, fontWeight:600, ...hs }}>
                {t('postMonsoonPeak', lang)}
              </span>
            )}
            {seasonal.monsoon && (
              <span style={{ fontSize:11, background:'#e3f2fd', color:'#0d47a1',
                             border:'1px solid #90caf9', padding:'3px 10px', borderRadius:20, fontWeight:600, ...hs }}>
                {t('monsoonActive', lang)}
              </span>
            )}
          </div>
        </div>

        <div style={{ background:cfg.bg, borderRadius:8, padding:'14px 28px', textAlign:'center', minWidth:130 }}>
          <div style={{ color:cfg.text, fontWeight:900, fontSize:18, letterSpacing:'0.05em' }}>{signal.signal}</div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:5, marginTop:5 }}>
            <span style={{ width:7, height:7, borderRadius:'50%', background:cfg.dot, display:'inline-block' }} />
            <span style={{ color:'rgba(255,255,255,0.8)', fontSize:11, ...hs }}>{signal.confidence}{t('confidence', lang)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
