# 🌊 FreightIQ (SIH26006) — AI & ML System Architecture Documentation
**Comprehensive Technical Guide for All Features Across 3 Platform Pages**  
*Ministry of Steel · Steel Authority of India Limited (SAIL) · Smart India Hackathon 2026*

---

## 📌 Executive Summary

FreightIQ solves Problem Statement **SIH26006**: *Development of an Intelligent Freight Forecasting Model for Optimized Vessel Chartering and Bulk Cargo Procurement from Overseas to the East Coast of India*.

Currently, bulk procurement managers operate reactively, booking single-voyage spot charters based on day-to-day market sentiment. This exposes public sector steelmakers (SAIL) to violent freight rate shocks, monsoon delays, and massive anchorage demurrage penalties (often exceeding **\$20,000 to \$25,000 per day per vessel**).

FreightIQ replaces this ad-hoc workflow with an **orchestrated multi-model platform** spanning 3 interconnected pages:
1. **Page 1: Freight Analysis** — Ingests cargo demand schedules and outputs forward freight rate forecasts (GARCH + Holt), market entry signals, vessel matching (mixed-integer + IMO CII), port compatibility, structured contract advice (CoA arbitrage), 5-pillar risk evaluation (VaR 95%), multi-route ocean optimization (MCDA), and bottom-line savings in ₹ Lakhs.
2. **Page 2: What-If Studio (Voyage Disruption Intelligence)** — Automatically monitors in-transit voyages, predicting 3 concurrent disruptions: (a) Bay of Bengal Cyclones, (b) Post-Monsoon Restocking Port Congestion, and (c) Main Engine / Technical Failures. It computes the financial loss of inaction and prescribes optimal alternate routes and pre-emptive safe-haven diversions.
3. **Page 3: Port Intelligence & Smart Port Switcher** — Scans all 7 major East Coast ports in real time (Paradip, Visakhapatnam, Gangavaram, Gopalpur, Dhamra, Haldia, Chennai). It evaluates berth utilization, river siltation, weather hazards, and solves a multi-port delivered landed cost minimization problem to recommend dynamic port switching.

---

## 📥 Data Ingestion, Access & Pre-Processing Pipeline

```mermaid
flowchart TD
    A[User Input: Manual UI Form OR Spreadsheet Upload] --> B[xlsx / SheetJS In-Memory Parser]
    B --> C[Fuzzy Alias Mapping & Normalization Engine]
    C --> D[POST /api/analyze Master Endpoint]
    D --> E[8 Core Maritime & Economic Knowledge Datasets]
    E --> F[6 Coordinated AI/ML Analytical Engines]
    F --> G[SQLite Persistence Audit Trail]
    G --> H[Interactive Multi-Card Frontend Dashboard]
```

### 1. Ingestion Layer
* **Format Flexibility:** Ingests single-voyage parameters or multi-row bulk procurement spreadsheets (`.csv`, `.xlsx`, `.xls`) using client-side `xlsx` parser.
* **Fuzzy Normalization:** Resolves heterogeneous industry terms to unified keys:
  * *Commodity:* `"thermal coal"`, `"coal"`, `"steam coal"` $\rightarrow$ `thermal_coal`; `"coking coal"` $\rightarrow$ `coking_coal`
  * *Origin:* `"Australia"`, `"Newcastle"`, `"Hay Point"`, `"AU"` $\rightarrow$ `AU`
  * *Destination:* `"Paradip"`, `"INPRD"` $\rightarrow$ `INPRD`; `"Vizag"` $\rightarrow$ `INVTZ`
* **Auto-Batch Indexing:** Assigns sequential IDs (`__id`) to multi-row uploads, allowing instant single-click execution of any shipment row.
* **Relational Audit Persistence:** Automatically logs every incoming request and structured result to an ACID-compliant SQLite database (`app/db/database.py`).

### 2. The 8 Core Maritime Knowledge Layers
1. **Freight Rates Dataset:** Baltic Capesize (BCI) and Panamax (BPI) correlated route-level base rates (\$/MT).
2. **Commodity Prices Dataset:** FOB benchmark prices across exporting nations (Australia, Indonesia, US, Mozambique, Russia, Brazil, South Africa, Gabon).
3. **Port Reference Specifications:** Physical engineering constraints across 8 Indian ports (Draft limit in meters, LOA, Beam, Berths, Annual Capacity).
4. **Port Congestion Streams:** Port-specific berth utilization percentages, vessel counts at anchor, and average waiting days.
5. **Vessel Fleet Profiles:** 6 vessel classes (Handymax to Capesize) with DWT, service speeds, daily charter hire (\$/day), fuel burn (MT/day), and draught.
6. **Macroeconomic Indicators:** Live RBI USD/INR exchange rate (₹94.35), Index of Industrial Production (IIP), GDP growth rate, domestic steel output, and global coal demand index.
7. **Climatological & Seasonal Factors:** Southwest & Northeast monsoon dates, post-monsoon restocking surge windows, and cyclone tracking indices.
8. **Maritime Sea-Lane Corridors:** Nautical miles, sailing days, canal restrictions (Suez), and strategic chokepoints (Malacca, Sunda, Lombok).

---

## 🧠 Page 1: Freight Analysis (8 Core Features)

### 1. Freight Rate Forecasting
* **AI/ML & Statistical Models:**
  * **GARCH(1,1) (Generalized Autoregressive Conditional Heteroskedasticity):** Models time-varying volatility clustering:
    $$\sigma_t^2 = \omega + \alpha \epsilon_{t-1}^2 + \beta \sigma_{t-1}^2$$
    Calibrated parameters: $\omega = 1.5 \times 10^{-6}$, $\alpha = 0.10$, $\beta = 0.88$. Produces forward 95% confidence cones ($\pm 1.96\sigma$).
  * **Holt’s Double Exponential Smoothing:** Captures level ($l_t$) and trend ($b_t$) with mean reversion over delivery horizon $h$:
    $$\hat{y}_{t+h} = l_t + h \cdot b_t$$
    Smoothing parameters: $\alpha = 0.35$, $\beta = 0.12$.
  * **Horizon-Decayed Ensemble Blender:** Dynamically balances short-term GARCH memory against long-term Holt trend:
    $$w_{\text{GARCH}} = \max(0.15, 0.70 - 0.006h), \quad w_{\text{Holt}} = 1 - w_{\text{GARCH}}$$
  * **Baltic Dry Index (BDI) Leading Indicator:** Live HTML scraping from TradingEconomics with synthetic fallback.
  * **14-Feature Rolling Pearson Correlation Importance:** Evaluates price drivers across lags (1d–30d), moving averages (7d, 14d, 30d), momentum, and monsoon flags.
* **Output:** Expected Freight Rate (\$/MT) and 95% Confidence Band.

### 2. Market Entry Signal
* **AI/ML Technique:**
  * **Quantitative Derivative & Volatility Threshold Engine:** Computes trend slope $\Delta_{\text{trend}} = \frac{\text{Forecast Rate} - \text{Spot Rate}}{\text{Spot Rate}}$ and normalized GARCH volatility percentage $\text{Vol}_{\%}$.
  * **Classification Rules:**
    * $\Delta_{\text{trend}} < -4\%$ and $\text{Vol}_{\%} < 4\% \rightarrow$ **BUY NOW (92% Confidence)**: Lock forward cover immediately.
    * $\Delta_{\text{trend}} > +3\%$ and $\text{Vol}_{\%} > 5\% \rightarrow$ **WAIT (60% Confidence)**: Overheated market; defer spot fixtures.
    * Mixed signals $\rightarrow$ **CAUTION (55% Confidence)**: Hedge 50% via CoA, float 50% in spot.
  * **Post-Monsoon Seasonal Override:** November–February delivery automatically triggers **BUY NOW ($\ge 80\%$ Confidence)** to beat the winter industrial restocking surge.
* **Output:** Color-coded Signal Badge (`BUY NOW`, `WAIT`, `CAUTION`) with % model confidence and tactical chartering instructions.

### 3. Vessel Recommendation & IMO CII Rating
* **AI/Optimization Algorithm:**
  * **Constrained Mixed-Integer Objective Function:** Evaluates all 6 bulk carrier types against port draft limits:
    $$\text{Eligible Fleet} = \{ v \in \text{Fleet} \mid \text{Draft}_v \le \text{Max Draft}_{\text{port}} \}$$
    Minimizes total delivered cost per metric tonne:
    $$\text{Cost/Tonne} = \frac{[\text{Days} \times \text{Hire} + \text{Fuel} \times P_{\text{VLSFO}} + \text{Carbon Levy} \times \text{CO}_2] \times N_{\text{voyages}}}{\text{Cargo MT}} + (N_{\text{voyages}} - 1) \times \$1.50/\text{MT}$$
  * **IMO 2026 CII Carbon Engine:** Computes Carbon Intensity Indicator rating:
    $$\text{CII} = \frac{\text{Fuel (MT)} \times 3.17 \times 10^6}{\text{DWT} \times \text{Distance (NM)}}$$
    Assigns international regulatory grades (**A, B, C, D, E**).
  * **Virtual Arrival Engine (Cubic Law):** Applies naval cubic propulsion physics ($\text{Fuel} \propto V^3$) to calculate slow-steaming bunker savings during anchorage delays.
* **Output:** Optimal vessel type (e.g., *Kamsarmax 82,000 DWT*), voyage count, fuel burn (MT), sea days, and IMO CII Grade.

### 4. Port Compatibility Verification
* **Algorithm:**
  * **4-Dimensional Physical Constraint Check:** Simulates vessel dimensions against port parameters: (1) Draft check, (2) Length Overall (LOA) check, (3) Beam check, and (4) Commodity discharging berth check.
  * **Mandatory Lightering Detection:** Detects deep-draft ships at shallow ports (e.g., Haldia Port max draft 8.5m vs Capesize draft 18.2m). Mandates daughter barge lightering at Sagar-Sandheads with a $+\$55,000$/voyage operational cost penalty.
  * **Congestion Integration:** Computes port berth occupancy percentage and waiting times.
* **Output:** Status badge (`COMPATIBLE`, `INCOMPATIBLE`, `LIGHTERING REQUIRED`) and checklist verification table.

### 5. Contract Recommendation
* **Financial Modeling:**
  * **Multi-Horizon Discount Arbitrage Model:** Exploits owner volume discounts for committed forward cargo:
    * *Spot Fixture:* $0\%$ discount (maximum spot volatility risk).
    * *3-Voyage CoA:* $\approx 6\%$ discount vs spot baseline.
    * *6-Month CoA:* $\approx 11\%$ discount vs spot baseline.
  * **Decision Matrix:** When forward rates are trending upward and duration $\ge 6$ months, the engine locks in a **6-Month Contract of Affreightment (CoA)** to maximize cost savings.
* **Output:** Recommended charter structure, rate in \$/MT, total expenditure commitment, and dollar savings vs spot.

### 6. Risk Assessment & Value-at-Risk (VaR)
* **Statistical Technique:**
  * **5-Pillar Weighted Composite Risk Index:**
    $$\text{Overall Score} = 0.30 R_{\text{market}} + 0.25 R_{\text{seasonal}} + 0.20 R_{\text{congestion}} + 0.15 R_{\text{geopolitical}} + 0.10 R_{\text{bunker}}$$
    Classifies risk into `LOW` ($<33$), `MEDIUM` ($33-59$), or `HIGH` ($\ge 60$).
  * **Parametric Value-at-Risk (95% VaR):** Quantifies worst-case financial downside over the voyage delivery horizon:
    $$\text{VaR}_{95\%} = \text{Cargo MT} \times \text{Freight Rate} \times \sigma_{\text{daily}} \times 1.96$$
  * **Monte Carlo Simulation (1,000 Paths):** Simulates freight expenditure distribution under Geometric Brownian Motion (GBM) shocks.
* **Output:** Overall risk score (0–100), risk level, 95% VaR (\$ USD), active alerts, and prescriptive mitigations.

### 7. Route Map & Ocean Route Optimization (CRITICAL FEATURE)
* **Current Operational Engine:**
  * **Multi-Criteria Decision Analysis (MCDA) Scoring:** Evaluates 3 Pareto-alternative ocean corridors per origin-destination pair:
    * *R1 (Primary via Malacca Strait):* Fastest, shortest, high traffic density.
    * *R2 (Alternate via Sunda Strait):* Bypasses Malacca congestion, medium traffic.
    * *R3 (Deep Water via Lombok Strait / Cape of Good Hope):* Deepest draft clearance, zero chokepoint/piracy risk, but adds transit days.
  * **MCDA Objective Function:**
    $$\text{Composite Score} = 0.35 S_{\text{time}} + 0.35 S_{\text{cost}} + 0.30 S_{\text{safety}}$$
    The route with the highest score is tagged **AI RECOMMENDED**.
  * **Auto-Divert Spatial Geometry:** If the vessel draft exceeds destination port depth or faces critical port shutdown, the system automatically detects compatible adjacent East Coast ports (e.g., Paradip $\rightarrow$ Dhamra / Gangavaram).
* **Advanced Next-Gen AI/ML Roadmap (Pitch for Judges):**
  1. *Deep Reinforcement Learning (DRL):* Proximal Policy Optimization (PPO) agents navigating continuous state-spaces (wave vectors, currents, wind).
  2. *Physics-Informed Neural Networks (PINN):* Embeds Holtrop-Mennen hydrodynamic resistance formulas to predict exact vessel speed loss in rough seas.
  3. *Spatiotemporal Graph Neural Networks (ST-GNN) + D* Lite:* Dynamic graph re-routing around moving Bay of Bengal cyclone cones.
  4. *Copernicus Marine & NOAA GFS Integration:* Ingesting real-time NetCDF oceanographic grids for micro-waypoint weather routing.
* **Output:** Interactive Leaflet map with colored route polylines, KPI comparison, and auto-divert alerts.

### 8. Estimated Savings Opportunity
* **Quantitative Accounting Model:**
  * **Dual-Vector Cost Reduction:**
    $$\text{Saving}_{\text{contract}} = (\text{Spot Rate} - \text{Recommended CoA Rate}) \times \text{Cargo MT} \times \text{Months}$$
    $$\text{Saving}_{\text{vessel}} \approx 4\% \times \text{Total Voyage Cost (Hire + Bunker + Carbon)}$$
  * **Live Currency Sync:** Converted to INR using live RBI reference rates:
    $$\text{Total Saving (INR)} = (\text{Saving}_{\text{contract}} + \text{Saving}_{\text{vessel}}) \times \text{USD/INR Rate}$$
* **Output:** Total savings in ₹ Lakhs, total in \$ USD, and unit savings in ₹/Tonne and \$/Tonne.

---

## ⚡ Page 2: What-If Studio (Voyage Disruption Intelligence)

### 1. Voyage Under Analysis (Baseline Benchmark)
* **Role:** Auto-inherits the active shipment from Page 1, establishing the ground-truth datum:
  * Baseline Sea Days: $T = \frac{\text{Distance NM}}{14.0 \times 24}$
  * Daily Voyage Running Cost: Daily Hire (\$19,500/d) + Fuel Burn (40 MT $\times$ \$580 = \$23,200/d) $\approx \$42,700/\text{day}$.
  * Contractual Demurrage Rate: \$22,000/day.

### 2. Cyclone / Severe Weather Alert
* **Prediction Model:** Bayesian Climatological Probability ($65\%$ in monsoon, $40\%$ non-monsoon) forecasting significant wave heights of $4\text{m}–7\text{m}$.
* **Impact of Inaction:** Stochastic transit delay of $3.5–7.0\text{ days}$, accumulating ₹1.0 to ₹1.8 Crores in extra hire, fuel, and demurrage.
* **AI Solution:** Dynamic Reroute via **Lombok Strait Deep Water Bypass** ($+600\text{ NM}$, $+2.0\text{ days}$).
* **Outcome:** Saves **3.5 days** and **₹60–₹85 Lakhs**, achieving a $35\%–55\%$ risk reduction.

### 3. Peak Demand Congestion / Seasonal Delay
* **Prediction Model:** $M/M/c$ Queuing Theory Berth Approximation + Post-Monsoon Restocking Coefficient.
* **Impact of Inaction:** In-transit sea delay ($1.5–4.0\text{d}$) + Anchorage queue ($2.0–5.0\text{d}$) outside Paradip/Vizag, causing ₹70 to ₹120 Lakhs in demurrage.
* **AI Solution:**
  * *For Indonesia Origins:* **48-Hour Advanced Departure** ($+0\text{ extra NM}$, clears queue, saving ₹40L+).
  * *For Australia Origins:* **Sunda Strait Monsoon Bypass** ($+300\text{ NM}$, $+1.5\text{d}$, saving 2.5+ days and ₹50L+).
* **Outcome:** Eliminates vessel wait times and achieves a $28\%–40\%$ risk reduction.

### 4. Main Engine / Technical Failure
* **Prediction Model:** Weibull Hazard Rate Reliability Modeling predicting $4\%–15\%$ auxiliary/main engine fault probability based on vessel age and continuous thermal load.
* **Impact of Inaction:** Open-ocean dead-ship drifting ($1–3\text{ days}$) + emergency offshore salvage/repair (\$45k–\$120k), costing ₹80 Lakhs to ₹1.5+ Crores.
* **AI Solution:** Nearest Certified Marine Engineering Safe-Haven Router (Colombo / Singapore / Port Klang) for planned 24-hour maintenance.
* **Outcome:** Saves **₹35–₹50 Lakhs** and eliminates **100%** of open-ocean casualty risk.

### 5. Multi-Disruption Synthesis
* **Worst Case (All Disruptions, No Action):** $+12.5$ to $16.0$ cumulative delay days; **₹2.8 to ₹3.5 Crores** in financial losses.
* **AI Optimum (Execute All AI Recommendations):** Saves **₹1.4 to ₹1.8 Crores** (\$150k–\$200k USD) and preserves delivery laycan windows.

---

## ⚓ Page 3: Port Intelligence & Smart Port Switcher

### 1. Macro Coastal Situational Radar
* **KPI Header Banner:** Displays Highest Risk Port, Active Monsoon Status, Average Coastal Delay Cost in INR, and Total Ports Analyzed.
* **Port Status Cards:** Displays 6 live metrics per port: Congestion Level, Weather Level, Permissible Draft, Vessels at Anchor, Average Wait Days, and Accumulated Delay Cost.
* **Berth Throughput Efficiency Formulation:**
  $$\text{Berth Efficiency (\%)} = \max\left(0, 100 - \left(\frac{N_{\text{waiting}}}{N_{\text{berths}}}\right) \times 15\right)$$
* **Geological & Hydrological Alerts:** Detects Hooghly River siltation and shallow tidal windows at Haldia Port.

### 2. Smart Port Switcher & Landed Cost Optimization
* **Delivered Landed Cost Minimization Algorithm:** Evaluates all eligible East Coast ports:
  $$\min_{p \in \text{Ports}} [\text{Voyage Cost}(p) + \text{Freight Charge}(p) + \text{Congestion Penalty}(p)]$$
  Where $\text{Congestion Penalty}(p) = \text{Avg Wait Days}(p) \times 0.5 \times \text{Daily Charter Rate}$.
* **Ranked Output Matrix:** Ranks ports from **#1 (Optimal)** to **#N**. Displays net savings vs current port (e.g., Switching from Paradip to Dhamra saves **₹54.2 Lakhs** and **3.8 days of wait time**).

### 3. Dedicated Port Deep-Dive Dashboard (`PortDashboard.jsx`)
* **Live Anchorage Queue Table:** Displays simulated vessels anchored outside the port (Name, DWT, Origin, Cargo, ETA, Status).
* **Adjacency Auto-Divert Graph:** Uses graph adjacency (`NEARBY`) to recommend deep-water alternatives if a ship's draft exceeds port limits.

---

## 📊 Master Feature & Algorithm Cheat-Sheet

| Module | Feature Name | Primary AI / ML / Numerical Technique | Core Datasets Accessed | Primary Business Output |
|---|---|---|---|---|
| **Page 1** | **Freight Forecasting** | GARCH(1,1) Volatility + Holt's Trend Smoothing Ensemble | Historical BDI, Route Base Rates, Seasonal Multipliers, Macro IIP | Expected Rate (\$/MT) & 95% Confidence Band |
| **Page 1** | **Market Entry Signal** | Quantitative Trend-Volatility Matrix & Restocking Override | Forward Forecast, Volatility Ratio, Winter Restocking Flag | `BUY NOW` / `WAIT` / `CAUTION` (% Confidence) |
| **Page 1** | **Vessel Optimizer** | Constrained Mixed-Integer Objective Min + IMO CII Rating | Fleet DWT/Hire/Fuel, Port Drafts, VLSFO \$580, Carbon Levy \$30 | Optimal Vessel (Kamsarmax), Voyages, CII Grade (A–E) |
| **Page 1** | **Port Compatibility** | 4-Way Geometric Clearance Check + Lightering Modeler | Port Draft, Quay LOA, Beam, Commodity Matrix, Congestion | `COMPATIBLE` / `INCOMPATIBLE`, Sagar Lightering Alert |
| **Page 1** | **Contract Recommender** | Multi-Horizon Discount Arbitrage Financial Engine | Cargo Volume, Contract Duration, Forward Market Trend | Contract Type (e.g. 6-Month CoA @ -11% Discount) |
| **Page 1** | **Risk Assessment** | 5-Pillar Weighted Radar + Parametric 95% VaR + Monte Carlo | Weather Indices, Port Congestion, Chokepoint Delays | Risk Score (0-100), Level (LOW/MED/HIGH), 95% VaR (\$) |
| **Page 1** | **Route Optimization** | Multi-Criteria Decision Analysis (MCDA) Scoring | Waypoints, Nautical Miles, Chokepoints, Traffic Density | Optimal Sea Route (R1/R2/R3), Transit Days, Detour Port |
| **Page 1** | **Savings Opportunity** | Dual-Vector Accounting + Live RBI Currency Conversion | Total Voyage Cost, Spot Rate, RBI USD/INR Rate (₹94.35) | Total Savings in ₹ Lakhs, \$ USD, and ₹/Tonne |
| **Page 2** | **Voyage Baseline** | Hydrodynamic Speed-Loss & Operational Cost Modeling | Ingested Cargo, Route NM, Daily Hire + Fuel + Demurrage | Baseline Sea Days & Daily Running Cost (\$42,700/d) |
| **Page 2** | **Cyclone Alert** | Bayesian Climatology Risk + Significant Wave Forecast | Seasonal Monsoon Flag, Bay of Bengal Storm Track Vectors | Lombok Strait Bypass Reroute (Saves ₹72 Lakhs & 3.5d) |
| **Page 2** | **Demand Congestion** | M/M/c Berth Queuing Model + Restocking Surge Index | Berth Occupancy %, Seasonal Coal Restocking Demand | 48h Schedule Advance / Sunda Bypass (Saves ₹55 Lakhs) |
| **Page 2** | **Technical Failure** | Weibull Hazard Rate & Marine Degradation Reliability | Engine Continuous Hours, Vessel Age, Thermal Load | Safe-Haven Divert to Colombo Hub (Saves ₹45 Lakhs) |
| **Page 3** | **Coastal Radar** | Multi-Threat Port Aggregator & Berth Queue Formula | East Coast Port Specs, Real-Time Queue, Weather Scores | Berth Efficiency % & Alert Level (CRITICAL to LOW) |
| **Page 3** | **Smart Port Switcher** | Delivered Landed Cost Minimization Algorithm | Voyage Costs, Freight Rates, Port Wait Days, Demurrage | Ranked Ports (#1-#N), ₹54.2L Net Savings identified |
| **Page 3** | **Port Dashboard** | Port Queue Simulation & Adjacency Divert Graph | Port Adjacency Graph (`NEARBY`), Draft Limits, Queue | Live Vessel Queue Table & Draft Divert Recommendation |

---
*Document officially compiled for Smart India Hackathon 2026 Presentation & Jury Defense.*
