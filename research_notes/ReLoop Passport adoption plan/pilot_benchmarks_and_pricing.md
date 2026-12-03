# Pilot Benchmarks and Pricing for ReLoop Passport (DPPs for refurbished laptops, Kosovo)

Research date: 2 Dec 2026. Method note: WebFetch was blocked for several primary domains (digitaleurope.org, publications.jrc.ec.europa.eu, docs.etherlink.com, oxera.com), so many figures below come from search-engine excerpts of the cited pages rather than full-page reads. Where a figure is from a vendor or secondary source, that is stated. Verified facts sit under "Cited Findings"; my own reasoning sits under "Inferences".

## Q1. CIRPASS / CIRPASS-2 and electronics DPP pilots: sectors, scope, KPIs, lessons, participants

### Takeaway
CIRPASS (ended March 2024) produced cross-sector definitions, a data model and roadmaps for electronics, batteries and textiles, but it ran no live pilots. CIRPASS-2 (May 2024 to April 2027) runs 13 pilots: 6 textile, 5 electronics, 1 tyres, 1 construction. I found no published per-pilot KPIs or final lessons yet. The Battery Pass consortium (April 2022 to April 2025, 11 organisations) is the best analogue for "content guidance plus demonstrator" in under a year.

### Cited Findings
- CIRPASS-2 supports 13 pilot deployments of DPP-enabled circular use cases across textiles, electronics, tyres and construction. It runs May 2024 to April 2027 and is funded by the EU Digital Europe Programme. — [EU Funding & Tenders Portal, CIRPASS-2 project page](https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/projects-details/43152860/101158775/DIGITAL); [DIGITALEUROPE project page](https://www.digitaleurope.org/projects/digital-product-passports-cirpass-2/)
- The pilot split is textile 6, electronics 5, tyres 1, construction 1. This comes from a Fraunhofer IZM slide; Fraunhofer IZM coordinates CIRPASS-2. — [FFG project record (Austrian participation)](https://projekte.ffg.at/projekt/5130221) (search excerpt, slide reference); see also [GoCircular presentation](https://globuc.com/wp-content/uploads/2_Eduard_Wagner__DPP_GoCircular.pdf)
- Named CIRPASS-2 participants in public material include whatt.io (cloud DPP platform), Avery Dennison / atma.io with circular.fashion (a textile pilot), and Energy Web. I did not find a public list naming the five electronics pilot companies. — [whatt.io press release](https://www.mynewsdesk.com/whatt-io/pressreleases/whatt-dot-io-participates-in-kickoff-meeting-for-cirpass-2-to-implement-digital-product-passports-in-europe-3327205); [Avery Dennison](https://apparelsolutions.averydennison.com/en/perspectives/avery-dennison-and-circular-fashion-bring-digital); [Energy Web on Medium](https://medium.com/energy-web-insights/cirpass-2-launches-to-advance-digital-product-passports-d1c5f08cd7f7)
- CIRPASS-2 outputs by mid-2026 include a DPP reference architecture, an open-source test environment with a mock EU registry, and surveys on DPP readiness and textile granularity. — [eudigitalproductpassport.org update](https://eudigitalproductpassport.org/updates/cirpass-2-reference-architecture-test-environment)
- CIRPASS (the first project) ended in March 2024. Its outputs were a cross-sector DPP definition, a common product data model, product-identification requirements, an open data-exchange approach, and use cases and roadmaps for electronics, batteries and textiles. Design principles discussed at the 5 March 2024 final event included linking each passport to a single product and decentralised data storage. — [CIRPASS Project Results](https://cirpassproject.eu/project-results/); [PSQR summary of the CIRPASS final event](https://psqr.eu/publications-resources/cirpass-dpp-event/)
- CIRPASS D2.1 (July 2023) mapped legal and voluntary requirements and screened emerging DPP-related pilots. — [CIRPASS D2.1 PDF](https://cirpassproject.eu/wp-content/uploads/2024/06/D2.1_Mapping-of-legal-and-voluntary-requirements-and-Screening-of-emerging-DPP-related-pilots-17-07-2023_new.pdf)
- A CIRPASS stakeholder-consultation study defined "key data" for DPPs in the electronics and textile sectors. — [Springer chapter, "Defining Key Data for DPPs Through Stakeholder Consultations Across Electronics and Textiles"](https://link.springer.com/chapter/10.1007/978-981-95-9276-0_36)
- Lessons from the Finnish battery, textile and logistics pilots (Sitra, 2024):
  - DPPs enable new circular business models.
  - Implementation "goes beyond a typical IT project" and becomes a strategic business initiative.
  - Data content and needs vary greatly by DPP user role.
  - Data-intermediary services matter for success.
  — [Sitra, Digital Product Passports: catalysing Europe's sustainable growth (2024)](https://www.sitra.fi/en/publications/digital-product-passports/)
- Battery Pass consortium: 11 industry, technology and science organisations. On 26 March 2024 in Berlin it released the first Technical Guidance and a software demonstrator for the EU Battery Passport, plus a LEGO physical model of the circular value chain. The project ran April 2022 to April 2025. — [Fraunhofer IPK press release](https://www.ipk.fraunhofer.de/content/dam/ipk/IPK_Hauptseite/dokumente/medieninformationen/PM_EN_Press%20Release_Battery%20Pass%20Consortium%20Publishes%20Technical%20Guidance_fnl.pdf); [Circulor](https://www.circulor.com/batterypassconsortium)
- The Battery Pass Content Guidance (v1.0, April 2023) is superseded by DIN DKE SPEC 99100. Its attribute longlist was updated in January 2025 to align. A Value Assessment was published in April 2024 and expanded in November 2024. — [acatech Content Guidance page](https://en.acatech.de/?p=21233); [acatech Value Assessment](https://en.acatech.de/allgemein/battery-pass-value-assessment/); [Systemiq executive summary, Nov 2024](https://systemiq.earth/wp-content/uploads/2024/11/2410_Value-assessment_Executive-Summary.pdf)

### Inferences
- These EU pilots are multi-year and multi-partner (CIRPASS-2 runs 36 months; Battery Pass ran 36 months with 11 partners). They are not comparable in scale to a single-SME pilot. ReLoop should borrow their artefacts instead: a data model or attribute list (the electronics "key data" set, Battery Pass/DIN DKE SPEC 99100 battery attributes) and design principles (one passport per serialised item; decentralised storage resolved through an identifier).
- Sitra's lesson that a DPP is "not just an IT project" suggests ReLoop's pilot KPIs should include business-process measures (time per record, staff adoption, buyer questions avoided) as well as technical ones.
- Battery health is the attribute most aligned with existing EU battery-passport content. This supports making it a core ReLoop field.

### Gaps
- I found no public per-pilot KPIs, participant counts or results for CIRPASS-2's five electronics pilots. The project site (cirpass2.eu) could not be fetched in this session.
- I found nothing on brand laptop/smartphone DPP pilots by Fairphone, Dell, HP, Lenovo or Circular Computing, or on the Product Circularity Data Sheet. These were not searched in depth because of the tool-call budget.
- I found no consolidated "lessons learned" final report from CIRPASS-2 (it is ongoing until April 2027).

## Q2. Consumer engagement with QR-based product information (scan rates) and textile DPP pilots

### Takeaway
Stated willingness to scan is high (66–75% in surveys). Observed behaviour is much lower: an EU JRC experiment found on-pack QR codes were scanned 24% of the time on average, and 37% of participants never scanned. The only vendor DPP figure found (EON at YOOX Net-a-Porter) is 12% of customers scanning. A realistic pilot assumption for unprompted buyer scans is roughly 10–25%, and most scans come from a few codes.

### Cited Findings
- EU Joint Research Centre behavioural experiment on QR codes and digital product information:
  - On average, QR codes were scanned 24% of the time.
  - 37% of participants never scanned any code.
  - Only 4% scanned all of them.
  — [JRC134602 publication record](https://publications.jrc.ec.europa.eu/repository/handle/JRC134602) (figures from search excerpt; full text not fetched)
- GS1 US survey (2025): 66% of consumers say they would scan a QR code on food packaging for freshness or ingredient information. This measures stated intent. — reported via [Retail Brew](https://www.retailbrew.com/stories/nearly-95-of-qr-code-scans-come-from-just-5-of-codes-what-gets-consumers-to-scan)
- Retail Brew headline: "nearly 95% of QR code scans come from just 5% of codes". Engagement is highly concentrated. — [Retail Brew](https://www.retailbrew.com/stories/nearly-95-of-qr-code-scans-come-from-just-5-of-codes-what-gets-consumers-to-scan)
- Scanova 2026 benchmark (about 8,500 live codes, 28 consumer-goods brands): the typical active packaging QR code earns about 21 scans. — cited via search excerpt alongside [Retail Brew](https://www.retailbrew.com/stories/nearly-95-of-qr-code-scans-come-from-just-5-of-codes-what-gets-consumers-to-scan) (primary Scanova report not fetched)
- Appinio study (5 European countries): about 75% of consumers say they have scanned a QR code on a food or drink product, and about half do so regularly. — [ESM Magazine](https://esmmagazine.com/drinks/three-quarters-of-consumers-have-scanned-a-qr-code-on-a-food-or-drink-product-study-finds-207710)
- Uniqode State of QR Codes 2026: product packaging is where 40% of respondents most often scan, compared with 58% for restaurants and 42% for websites. — [Uniqode, State of QR Codes 2026](https://www.uniqode.com/unique-angles/playbooks/state-of-qr-codes-2026/consumer-behaviour) (vendor survey)
- EON Digital ID at YOOX Net-a-Porter: 12% of customers scanned a product, and 81% said they were likely to use the Digital ID in future. This is a vendor case study with no date or method. — [casestudies.com, YNAP x EON](https://www.casestudies.com/company/eon-xyz/case-study/yoox-net-a-porter-group-customer-case-study)
- Retailers need incentives to get customers to scan DPP QR codes. Nobody's Child offered gifted credit for engagement. — [Mintel](https://www.mintel.com/insights/retail/digital-product-passports-how-retailers-can-turn-compliance-to-consumer-focused-value/)
- GS1 Sunrise 2027 aims for QR codes with GS1 standards to be widely adopted by the end of 2027. Retailer pilots mostly found that POS systems need upgrades. The Tesco/GS1 UK two-year pilot noted that scannable by phone does not mean scannable at POS, and that QR codes take up front-of-pack space. No consumer engagement rates were published in the excerpts. — [GS1 endorsement statement (June 2024)](https://gs1.org/sites/gs1/files/2024-06/global-industry-endorsement-statement-qr-codes-with-gs1-standards.pdf); [GS1 UK, Tesco pilots](https://www.gs1uk.org/insights/news/what-two-years-of-QR-code-pilots-taught-Tesco-and-GS1-UK); [Packaging Dive](https://www.packagingdive.com/news/gs1-sunrise-2027-adoption-pack-expo/872821/)

### Inferences
- There is a gap of roughly 3x between intent (66–75%) and behaviour (12–24%). ReLoop should set its pilot KPI on observed scans per sold unit, not on survey intent.
- A refurbished laptop costs far more than a grocery item, and buyers face real information asymmetry (battery, condition). So scan propensity at or before purchase may sit above the packaging benchmarks. This is a hypothesis to test, not evidence.
- A reasonable baseline target: at least 20% of sold units scanned at least once within 30 days (JRC average 24%; EON 12%). A stretch target would be 40% or more if staff actively show the QR at the point of sale.

### Gaps
- I found no published scan-rate data for QR/DPP on electronics or refurbished devices.
- I found no Arianee pilot engagement figures (not searched due to budget).
- I found no Kosovo or Western Balkans data on consumer QR-scanning behaviour.

## Q3. Refurbished-device trust interventions (battery reports, grading, warranty) and lemons-market evidence

### Takeaway
Strong academic evidence shows that seller disclosure raises prices in used-goods markets (Lewis 2011, eBay Motors). Buyers of refurbished phones consistently cite battery and condition uncertainty as a barrier. However, I found no rigorous study that quantifies the price or conversion uplift from a battery-health report or a warranty on refurbished electronics specifically.

### Cited Findings
- Lewis (2011), *American Economic Review* 101(4): 1535–46, on eBay Motors (then the largest US used-car market). Voluntary online disclosure (photos, text) creates a contract that reduces adverse selection. "Online disclosures are important price determinants," and disclosure costs affect both how much sellers disclose and the prices they get. Photo count was instrumented and shown to affect outcomes. — [IDEAS/RePEc abstract](https://ideas.repec.org/a/aea/aecrev/v101y2011i4p1535-46.html); [Harvard DASH working paper](https://dash.harvard.edu/bitstream/handle/1/4724767/lewis_asymmetricinformation.pdf?sequence=2)
- Carfax's own data: an accident on record cuts retail value by about $500 on average and about $2,100 for severe damage. The source has a commercial interest. — [CARFAX Vehicle History Reports](https://www.carfax.com/Vehicle-History-Reports)
- A JMsolutions industry study (about 2008, vendor-sponsored) found that dealers who ran Carfax reports before retail cut vehicle turn time by about 5 days on average. — [Vehicle Remarketing](https://www.vehicleremarket.com/news/jmsolutions-study-finds-that-cars-sell-up-to-nine-days-faster-with-carfax-report)
- Prior research finds lower willingness to pay for refurbished products than for new ones. Information about prior use does not have a uniform effect, and verbal prior-use information can lower evaluations when there is no visible wear. — [TU Delft repository paper on refurbished smartphones](https://repository.tudelft.nl/file/File_f95cea73-5c4f-48d3-9313-01092ddf8c03?preview=1); [TU Delft RIDS paper](https://pure.tudelft.nl/ws/portalfiles/portal/33421047/RIDS9_0287.pdf)
- GSMA: refurbished-phone labelling is inconsistent. Sellers using the same grade word may apply different criteria for screen condition, battery health and warranty length, which creates a "trust gap". — [GSMA, Closing the Trust Gap](https://www.gsma.com/solutions-and-impact/connectivity-for-good/external-affairs/?p=19305)
- Industry commentary (Assurant): consumers need "transparent battery health, simple condition descriptions, and warranties that feel meaningful". It also cites an iD Mobile survey in which 61% worry about poor battery life (not verified against the original). — [TechRadar Pro](https://www.techradar.com/pro/people-arent-put-off-by-used-theyre-put-off-by-uncertainty-how-the-smartphone-industry-can-build-trust-in-refurbished-devices)
- Back Market's practices:
  - Its grades are cosmetic only; functionality is the same across grades.
  - Minimum battery capacity is 80% (90% for Premium).
  - Devices carry a 1-year warranty and a 30-day return window.
  — [Back Market grades](https://www.backmarket.com/en-us/c/smartphone-guides/what-are-back-market-phone-grades); [Back Market quality](https://backmarket.com/en-us/quality)

### Inferences
- The used-car literature (Lewis 2011; the Carfax days-to-sale claim) supports the hypothesis that verified, standardised condition disclosure raises price and speeds sale. ReLoop's pilot should therefore measure realised price premium and days-to-sale for passported vs non-passported units (an A/B or matched comparison), rather than assume an uplift.
- Back Market's benchmarks (battery capacity of at least 80%, 12-month warranty, cosmetic grades A/B/C) are a de facto market standard that ReLoop's passport fields could mirror.

### Gaps
- I found no peer-reviewed estimate of the price or conversion uplift from battery-health disclosure or warranty length on refurbished laptops or phones.
- I found no Back Market investor data on conversion by grade or warranty.

## Q4. Time and cost to create a DPP record; SME burden (ESPR impact assessment)

### Takeaway
I found no source giving minutes per product to create a DPP record. The ESPR impact assessment SWD(2022) 82 could not be accessed, and secondary sources say it treats DPP costs as hard to quantify at framework level. Circulating per-item figures (€0.02–2.50) and vendor SME platform prices (under €10k a year) are unverified or vendor-sourced.

### Cited Findings
- The official cost reference is the Commission impact assessment SWD(2022) 82 (30 March 2022). A secondary source says it gives only framework-level estimates and calls the costs hard to quantify. — [Council copy of the IA annexes (ST-7854-2022-ADD-5)](https://data.consilium.europa.eu/doc/document/ST-7854-2022-ADD-5/en/pdf); characterisation via [esprguide.com](https://esprguide.com/) (secondary, unverified)
- In July 2025 the Commission opened surveys for a new DPP impact assessment on the costs and impacts for DPP service providers. — [European Commission news, 25 Jul 2025](https://single-market-economy.ec.europa.eu/news/take-part-our-impact-assessment-digital-product-passport-2025-07-25_en)
- The EU DPP Registry is due to become operational on 20 July 2026. — [EC DPP page](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport_en)
- A Sustainalytics blog cites €0.02–€2.50 per item as a DPP cost range, with its origin unclear. A ResearchGate white paper cites €0.0229 per instance. Neither is verified against the IA. — [Morningstar Sustainalytics blog](https://www.sustainalytics.com/morningstar-sustainalytics-ratings-transparency/esg-methodology-development-external-consultation/external-consultation---thank-you/investors-esg-blog/the-business-of-circularity--why-digital-product-passports-and-eco-modulated-fees-matter-for-apparel); [ResearchGate, The Economics of DPPs](https://www.researchgate.net/publication/392364040_The_Economics_of_Digital_Product_Passports_-_From_Materials_to_Market)
- Vendor estimate (Renoon, via Wise): entry-level DPP solutions for small businesses cost under €10,000 a year; mid-sized firms pay €15,000–50,000 a year. — [Wise, EU Digital Product Passport](https://wise.com/gb/blog/eu-digital-product-passport)
- Germanwatch (Dec 2025): DPP processes are "often more time-consuming than they need to be", partly because MSMEs lack information such as disassembly instructions and material content. This is a qualitative finding. — [Germanwatch policy brief](https://www.germanwatch.org/sites/default/files/2025-12/Germanwatch_The%20Digital%20Product%20Passport%20for%20MSMEs%20in%20the%20Circular%20Economy_0.pdf)
- Traceable Digital (vendor, beta) claims AI workflows cut manual DPP data-entry time by 60–70%. No baseline in minutes is given. — [EU Circular Economy Stakeholder Platform listing](https://circulareconomy.europa.eu/platform/fr/node/9847)
- Other SME-focused sources: an SBS study on DPP requirements for SMEs, a 2025 SME Envoys report on the DPP, and a May 2026 SBS/EBC/SMEunited statement on the DPP Registry implementing act. I could not extract any cost figures from them. — [SBS study](https://sbs-sme.eu/?p=32169); [SME Envoy report](https://dgeconomia.gov.pt/gestao-de-ficheiros-externos-dgae-ano-2025/sme-envoy-report-on-the-dpp-pdf.aspx); [SBS/EBC/SMEunited statement, May 2026](https://sbs-sme.eu/wp-content/uploads/2026/05/2026-05-27-SBS-EBC-SMEunited-Common-Statement-on-DPP-Registry-Implementing-Act_FINAL.pdf)

### Inferences
- Since no benchmark exists, ReLoop's pilot should produce its own figure: time each passport creation for the first 50–100 units (with and without battery-report auto-import). This would itself be a novel, publishable KPI.
- If ReLoop charges €0.30–1.00 per passport, it sits inside the circulating €0.02–2.50 per-item range. It is far below enterprise DPP platform costs (€10k+ a year), which is a credible positioning for micro-refurbishers.

### Gaps
- I found no verified per-product cost figure from SWD(2022) 82; the cost annex was not accessible.
- I found no measured data-entry time per item from any DPP pilot.

## Q5. SaaS pricing benchmarks for micro-businesses in Kosovo / Western Balkans; wages

### Takeaway
Kosovo's average gross monthly wage was about €713 in 2025 (€639 in 2024), per secondary reports of Kosovo Agency of Statistics (ASK) data. Documented local SaaS price points are sparse. The one concrete Kosovo benchmark is a fiscal-software provider (Enter) at €9.99 a month, later €50 a year plus VAT (2021). A €15–30 monthly fee would be about 2–4% of one average gross wage and above the only known local fiscal-SaaS price.

### Cited Findings
- Average gross monthly salary in Kosovo: €477 in 2019, €713 in 2025. This is a secondary report citing ASK. — [Periskopi, June 2026](https://periskopi.com/en/2026/6/report-ek-kosovo-wages-balkans-citizens-continue-feel-expensive)
- Average gross monthly salary in 2024: €639. — [Politiko](https://politiko.al/english/kosova/paga-mesatare-ne-kosove-arriti-639-euro-ne-2024-n-i533247); [Voxnews](https://www.voxnews.al/english/biznes/shqiperia-humb-garen-e-pagave-ne-rajon-mbetemi-qytetaret-me-te-ardhurat-m-i114035)
- ASK published "Niveli i Pagave në Kosovë, 2025" on 29 May 2026; I could not read the figures directly. The ASK data portal table is at the link given. — [ASKdata wage-level table](https://askdata.rks-gov.net/pxweb/en/ASKdata/ASKdata__Labour%20market__Niveli%20i%20Pagave/tab01.px/)
- Conflicting figure: Tax Administration data cited by GAP Institute gives an average gross wage of €763 and a median of €609 (not ASK). — [GAP Institute, minimum wage paper](https://www.institutigap.org/documents/98185_minimum_wage.pdf)
- Kosovo fiscal-software provider Enter: new businesses could start at €9.99 a month. From 1 Dec 2021 it charged €50 plus VAT a year for technical control and subscription. — [Periskopi, Dec 2021](https://periskopi.com/en/2021/12/submission-enter-technical-checks-annual-subscriptions-50-euros)
- ArkaPay (Kosovo POS) advertises "low monthly pricing" but publishes no figure. — [ArkaPay](https://sites.google.com/view/arkapay/about)
- Kosovo regulation: Administrative Instruction 01/2026 governs electronic fiscal devices and software. An Odoo Kosovo fiscalization module exists. — [fiscal-requirements.com, Kosovo](https://www.fiscal-requirements.com/countries/43); [Odoo l10n_xk_fiscalization](https://apps.odoo.com/apps/modules/19.0/l10n_xk_fiscalization)
- Non-Kosovo comparator: Paysera POS costs €20 plus VAT a month (Lithuania). — [Paysera](https://www.paysera.lt/v2/en-LT/solutions-for-retailers)

### Inferences
- €15/month is about 2.1% of a €713 gross monthly wage; €30/month is about 4.2%. Against the only documented Kosovo micro-SaaS price (€9.99/month, then about €4/month equivalent), €15–30 is a premium tier. It needs a clear revenue case, for example a higher selling price or faster sale per laptop.
- €0.30–1.00 per passport on a refurbished laptop selling for an assumed €200–500 is 0.06–0.5% of price. This looks affordable if it moves price even marginally; the Lewis/Carfax evidence suggests disclosure can affect price.
- A refurbisher selling about 30 laptops a month at €1 per passport pays €30, roughly the top of the subscription range. A hybrid model (low base plus per-passport fee) may suit volume variability. These are inferences, not benchmarks.

### Gaps
- I found no current (2025–2026) published monthly prices for Kosovo or Western Balkans POS/accounting SaaS.
- The official ASK 2025 figure was not read directly; €713 is secondary.
- I have no Kosovo minimum-wage figure verified in this session.

## Q6. Blockchain anchoring costs on Etherlink (Tezos EVM L2) or similar L2s

### Takeaway
Etherlink fees are a tiny fraction of a cent. The documented default gas price is 1 gwei (0.000000001 XTZ), and a worked docs example costs about 0.00062 XTZ. With XTZ at about $0.25–0.32 in late 2026, that is roughly $0.0002 per transaction. Anchoring cost is negligible next to a €0.30–1.00 passport fee.

### Cited Findings
- Etherlink fees have two parts. The execution (gas) fee is burned. The inclusion fee goes to the sequencer to cover data posted to Tezos L1, so transactions with more data pay more. The minimum base fee is 1 gwei; execution gas is capped at 30M per transaction; the speed-limit target is 13.5M gas/s; priority fees (tips) are ignored; the gas price rises under high demand. — [Etherlink docs, fees](https://docs.etherlink.com/network/fees); [Etherlink docs, fee structure](https://docs.etherlink.com/overview/fee-structure)
- Default gas price is 1 gwei (0.000000001 XTZ). A worked example with an estimate of 623,766 gas gives a total fee of 0.000623766 XTZ. The docs point to the explorer's gas tracker for live prices. — [Etherlink docs, estimating fees](https://docs.etherlink.com/building-on-etherlink/estimating-fees)
- Chainspect lists Etherlink's average transaction fee at $0.0005367 (snapshot, undated). — [Chainspect, Etherlink](https://chainspect.app/chain/etherlink)
- XTZ price in late 2026:
  - About $0.257 (CoinMarketCap, around November 2026).
  - $0.2526 (CoinStats).
  - $0.317 (AMBCrypto, around October 2026).
  - All-time low $0.1918 on 12 Aug 2026.
  — [CoinMarketCap](https://coinmarketcap.com/currencies/tezos/news); [CoinStats](https://coinstats.app/ai/a/tezos-price-prediction); [AMBCrypto](https://ambcrypto.com/coins/tezos/)
- For context, Ethereum L1 fees hit about 0.16 gwei, or about $0.01 per transaction, in late 2025. — [Cointelegraph](https://cointelegraph.com/news/ethereum-fees-pennies-daily-transactions-1-6m?rand=50490)

### Inferences
- At 1 gwei and $0.26/XTZ:
  - A simple anchor transaction (about 50–100k gas) costs about 0.00005–0.0001 XTZ, which is less than $0.0001.
  - A contract deployment (about 1–3M gas) costs about 0.001–0.003 XTZ, roughly $0.0003–0.0008.
  - These are my calculations from documented gas pricing, not published figures; the inclusion fee for larger calldata adds some cost.
- Batching (for example, one Merkle-root anchor per day) makes the per-passport chain cost effectively zero. The material costs are wallet and key management, RPC reliability, and explaining the chain to buyers, not gas.
- Fee risk: the gas price can rise under demand, and XTZ is volatile (it hit an all-time low in Aug 2026). A per-passport fee of at least €0.30 leaves more than 1,000x headroom.

### Gaps
- I found no official dated 2025–2026 average-fee statistic from the Etherlink explorer; the page could not be fetched.
- I have no measured contract-deployment cost on Etherlink, only the calculation above.
- I did not compare other L2s (Base, Optimism, Arbitrum) beyond links to their fee docs ([Base](https://docs.base.org/chain/fees), [Optimism](https://docs.optimism.io/stack/transactions/fees)).
