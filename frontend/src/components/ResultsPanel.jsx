import { useState } from 'react'
import SummaryBanner from './cards/SummaryBanner'
import ForecastCard  from './cards/ForecastCard'
import SignalCard    from './cards/SignalCard'
import VesselCard    from './cards/VesselCard'
import PortCard      from './cards/PortCard'
import ContractCard  from './cards/ContractCard'
import RiskCard      from './cards/RiskCard'
import SavingsCard   from './cards/SavingsCard'
import RouteMap      from './RouteMap'
import { t, hiStyle } from '../i18n'

const MONTH_MAP = {
  Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,
  Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12,
}
const VESSEL_DRAFTS = {
  Handymax:11.5, Supramax:12.5, Ultramax:12.8,
  Panamax:13.5,  Kamsarmax:13.8, Capesize:18.2,
}

export default function ResultsPanel({ result, onVesselClick, onPortClick, onVesselPctChange, lang = 'en' }) {
  const {
    input_summary, freight_forecast, market_signal,
    vessel_recommendation, port_compatibility,
    contract_recommendation, risk_assessment,
    savings_opportunity, seasonal_context, economic_snapshot,
  } = result

  const month = MONTH_MAP[input_summary.period?.split(' ')[0]] || 11
  const hs    = hiStyle(lang)

  const ecoItems = [
    { lKey:'USD/INR',     v: economic_snapshot.usd_inr },
    { lKey:'iipGrowth',   v:`${economic_snapshot.iip_growth_pct}%` },
    { lKey:'gdpGrowth',   v:`${economic_snapshot.gdp_growth_pct}%` },
    { lKey:'steelOutput', v:`${economic_snapshot.india_steel_output_mt_month}M MT/mo` },
    { lKey:'coalDemand',  v:`${economic_snapshot.global_coal_demand_index} idx` },
  ]

  return (
    <div>
      <SummaryBanner input={input_summary} signal={market_signal} seasonal={seasonal_context} lang={lang} />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
        <ForecastCard  data={freight_forecast}        input={input_summary}          lang={lang} />
        <SignalCard    data={market_signal}                                           lang={lang} />
        <VesselCard    data={vessel_recommendation}                                  lang={lang} />
        <PortCard      data={port_compatibility}                                     lang={lang} />
        <ContractCard  data={contract_recommendation}                                lang={lang} />
        <RiskCard      data={risk_assessment}                                        lang={lang} />
      </div>

      {/* Route Map */}
      <div style={{ marginBottom:16 }}>
        <RouteMap
          originId={input_summary.origin_id}
          destPortId={input_summary.port_id}
          month={month}
          vesselData={{
            ...vessel_recommendation,
            cargo_mt: input_summary.quantity_mt,
            draft_m:  VESSEL_DRAFTS[vessel_recommendation.vessel_type] || 13.8,
          }}
          onVesselClick={onVesselClick}
          onPortClick={onPortClick}
          lang={lang}
        />
      </div>

      <SavingsCard data={savings_opportunity} usdInr={economic_snapshot.usd_inr} lang={lang} />

      {/* Economic indicators footer */}
      <div className="card" style={{ padding:'14px 20px', marginTop:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
          <div style={{ flex:1, height:1, background:'#dde3f4' }} />
          <span style={{ fontSize:10, fontWeight:700, color:'#6b7a9e',
                         textTransform:'uppercase', letterSpacing:'0.1em', ...hs }}>
            {t('economicIndicators', lang)}
          </span>
          <div style={{ flex:1, height:1, background:'#dde3f4' }} />
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'8px 32px' }}>
          {ecoItems.map(i => (
            <div key={i.lKey} style={{ fontSize:12 }}>
              <span style={{ color:'#6b7a9e', ...hs }}>
                {/* USD/INR has no i18n key — keep as-is; others use t() */}
                {i.lKey === 'USD/INR' ? 'USD/INR' : t(i.lKey, lang)}:{' '}
              </span>
              <span style={{ color:'#003087', fontWeight:700 }}>{i.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
