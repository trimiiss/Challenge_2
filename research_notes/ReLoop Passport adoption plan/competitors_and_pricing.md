# Competitors and Pricing: ReLoop Passport (blockchain-anchored DPP for refurbished laptops, small refurbishers, Compellio Registry)

Research date: 2026-12-02. Budget-limited pass (about 20 tool calls). Several vendor sites (compellio.com, compell.io) could not be fetched; one search was rate-limited. Anything not found is listed under Gaps, not guessed.

## 1. Refurbished marketplaces: trust mechanisms and seller fees

### Takeaway
Marketplaces build buyer trust through their own charters and grading, refurbisher vetting, warranties and battery floors. They do not show per-device evidence such as diagnostics logs or erasure certificates. Back Market's commission is about 10% plus a monthly fee, and Amazon Renewed charges a subscription plus category referral fees. Seller fees for refurbed and Swappie are not public.

### Cited Findings
**Back Market**
- Its Quality Charter requires smartphones to have at least 80% battery health and 100% charge capacity — [Back Market US battery guide](https://www.backmarket.com/en-us/c/smartphone-guides/refurbished-phone-battery)
- All non-smartphone devices need a battery with at least 85% of original capacity. The laptop quality page says "minimum 85% battery health with 100% charge capacity" and that batteries below the bar are replaced — [Back Market help center](https://help.backmarket.com/hc/articles/360026656634); [Back Market IE laptop quality](https://backmarket.ie/en-ie/quality/laptops)
- Sources conflict on smartphones: the Spanish site cites 85% — [Back Market ES](https://backmarket.es/es-es/c/news/refurbished-phones-batteries)
- Refurbisher vetting: "only the best refurbishers are selected (on average, 1 in 3)". Back Market monitors sellers through "secret shopping, onsite visits to refurbishment centres" and customer reviews — [Back Market help center](https://help.backmarket.com/hc/articles/360026656634); [Back Market quality](https://www.backmarket.com/en-us/quality)
- The "Verified Refurbished" label requires a 25-point inspection — [Back Market phone grades](https://backmarket.com/en-us/c/smartphones/what-are-back-market-phone-grades)
- The B2B grading scheme is published — [Back Market Pro grading](https://pro.backmarket.com/pages/grading)
- Battery remedy windows differ between help articles: one says repair is owed if capacity is below 90% in the first 30 days or below 80% in months 1–12; another says below 80% within 6 months — [Help article 360026656374](https://help.backmarket.com/hc/en-us/articles/360026656374-Battery-life-expectations-)
- Seller fees: the legal page says sellers pay "a monthly flat fee and a commission on all confirmed transactions", and the commission is "a fixed rate of the amount of the transaction, including all taxes (including shipping)". No percentage is published — [Back Market UK legal](https://www.backmarket.co.uk/refurbish); [Back Market IE legal](https://www.backmarket.ie/refurbish)
- Third-party estimates put the commission at about 10% of GMV plus about €50/month, with seller commissions making up 68% of revenue — [Sacra](https://sacra.com/research/back-market). Global Sources gives a range of 10–20% — [Global Sources](https://www.globalsources.com/knowledge/how-to-become-a-seller-on-backmarket)
- Buyers also pay a "Quality Assurance Fee" of up to 2% of the cart (minimum $0.49) — [Back Market help](https://help.backmarket.com/hc/articles/360019267240); [Back Market UK service fee](https://www.backmarket.co.uk/content/event/why-does-back-market-charge-a-service-fee-on-my-order/744)

**refurbed**
- Devices go through up to 40 steps in four phases: data cleansing, exchange of components, renewal and grading. Every device has a minimum 12-month warranty and a 30-day free trial. Sellers are monitored on quality, delivery and satisfaction, with escalating consequences — [refurbed Quality Promise](https://www.refurbed.de/en-de/quality/); [refurbed IE](https://www.refurbed.ie/quality/)
- Seller commission: not public in the sources found.

**Swappie** (vertically integrated: refurbishes its own iPhones, not an open marketplace)
- Offers four cosmetic grades. Every phone is "fully tested by our technicians". A phone fails QC if its battery "does not perform within acceptable limits" — [Swappie Help Center](https://help.swappie.com/article/before-buying-faqs/)

**Amazon Renewed**
- Requires a Professional account at $39.99/month in the US (£25/month ex VAT in the UK, A$49.95 in Australia) plus selling fees — [Amazon Renewed US](https://sell.amazon.com/programs/renewed); [UK](https://sell.amazon.co.uk/programmes/renewed); [AU](https://sell.amazon.com.au/renewed)
- Performance thresholds from the 2020 program terms: Order Defect Rate below 0.8%, average product rating above 3.70, Renewed Quality Score above 98%. These may have changed since — [Amazon Renewed Program Terms PDF](https://m.media-amazon.com/images/G/02/rainier/help/legal/Amazon_Renewed_Program_Terms_EN_161220.pdf)
- A third-party guide puts referral fees at about 5–45% by category — [Seller Labs](https://www.sellerlabs.com/?p=19017)

### Inferences
- Marketplaces sell trust in the platform (charter, audits, warranty), not trust in the individual device. A buyer sees a grade and a warranty but no device-level evidence they can check: no battery report, erasure certificate or repair log. A per-device record anchored on a blockchain would fill that gap.
- Back Market's costs (about 10% commission, a monthly fee, a 1-in-3 acceptance rate and EU logistics) are a high bar for a 5-person Kosovo shop. Such shops mostly sell locally via social media or classifieds, where there is no trust layer at all. This is ReLoop's opening.
- Positioning: complement the marketplaces rather than compete. A ReLoop record could also serve as supporting evidence when applying to sell on Back Market or refurbed.

### Gaps
- Apple Certified Refurbished: not researched, owing to the call budget. Commonly known features include a new battery and outer shell and a 1-year warranty, but these were not verified with a source here.
- refurbed and Swappie seller commission rates: not public in the sources found.
- Exact Back Market commission percentage: official pages give no number; only third-party estimates exist.

## 2. Device diagnostics and certification tools used by refurbishers

### Takeaway
Blancco and Phonecheck are the established tools. Each produces per-device certificates or reports, and pricing is mostly quote-based. Blancco reseller listings suggest roughly $18 per asset per year, or about $20 per drive in small bundles. No Phonecheck per-report price is public. NSYS, PC-Doctor and WhereverSim were not covered in this pass.

### Cited Findings
- Blancco: each erasure "automatically generates a verifiable Certificate of Erasure", included in the license — [Blancco cost/bundles page](https://blancco.com/blancco-cost-bundles-pricing/)
- Blancco's custom pricing requires contacting sales — [Blancco buy now](https://blancco.com/buy-now/)
- Blancco on AWS Marketplace: a 12-month Starter Bundle (Drive Eraser plus Management Portal) for up to 50 drives costs $999, and a 100-drive bundle costs $1,999. Both are non-refundable — [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-dmwypwavahitq)
- Blancco via CDW: a 1-year Enterprise Edition subscription for 1 asset was listed at $17.99. The CDW 1-license SKU was discontinued on 2025-03-15 — [CDW](https://www.cdw.com/product/blancco-drive-eraser-enterprise-edition-subscription-license-1-year-1/8183818); [CDW discontinued SKU](https://cdw.com/product/blancco-drive-eraser-subscription-license-1-license/5483771)
- Phonecheck Device History Report: a "Carfax-like" report covering repair history, lost/stolen status, carrier financial locks and software locks. It is aimed at both buyers and sellers — [Phonecheck DHR](https://www.phonecheck.com/device-history-report); [Digital Journal PR](https://www.digitaljournal.com/pr/phonecheck-delivers-new-levels-of-transparency-for-buying-refurbished-mobile-devices-with-industrys-first-carfax-like-device-history-report)
- Phonecheck's per-report price is not listed. Bulk certification ("up to thousands of phones per day") runs through its diagnostics, erasure and API suite, and the page directs buyers to a demo request — [Phonecheck DHR](https://www.phonecheck.com/device-history-report)
- G2: "Phonecheck has not provided pricing information" — [G2 Phonecheck pricing](https://www.g2.com/products/phonecheck/pricing)
- Phonecheck also markets an IMEI checker and a "Certified Used Devices" program — [Phonecheck IMEI checker](https://www.phonecheck.com/imei-checker); [Certified used devices](https://www.phonecheck.com/certified-used-devices)

### Inferences
- Both tools are phone-first. Blancco's erasure certificate is the de facto evidence for laptops. ReLoop should ingest these existing artifacts (a Blancco certificate PDF or hash, plus battery reports) rather than compete with them. Free tools such as the Windows `powercfg /batteryreport`, macOS System Report and open-source erasure tools like nwipe could be the low-cost path for Kosovo shops, but this is an inference with no cited cost data.
- At about $18–20 per device for certified erasure alone, the cost is a large share of the margin on a €200–300 used laptop in the Western Balkans. ReLoop's pricing must sit well below that.

### Gaps
- NSYS, PC-Doctor, WhereverSim, Blancco Mobile Diagnostics, CheckMEND and IMEI.info: no data gathered. The CheckMEND search failed with a rate limit.
- Phonecheck per-report retail price: not public.

## 3. Refurbishment standards and certifications

### Takeaway
The certifications are process audits of the facility, not device-level records. They cost tens of thousands of dollars over a 3-year cycle (R2v3 estimates), which is out of reach for a 5-person shop. EN 50614 replaced PAS 141. BSI's Kitemark (first held by Circular Computing) certifies the process, not the product.

### Cited Findings
- R2v3: SERI says audit time depends mainly on how many processes (appendices) are in scope. No official prices are published — [SERI knowledge base](https://sustainableelectronics.org/knowledge-base/what-are-the-main-cost-drivers-for-an-r2v3-audit/); [SERI Steps to Getting Certified](https://sustainableelectronics.org/wp-content/uploads/2021/03/Steps-to-Getting-Certified-2021.03.pdf)
- R2v3 cost estimate from a single unofficial consultant blog (March 2026): about $16,500–45,500 in certification body fees over 3 years, a year-3 recertification of about $5,000–14,000, and roughly $12,000–28,000 of internal labor for a 30-person facility. Not independently verified — [ther2consultant blog](https://ther2consultant.pages.dev/blog/r2-certification-cost-breakdown-what-to-expect/)
- e-Stewards: a sliding-scale annual membership fee based on electronics revenue, plus an annual license and marketing fee from year 2, plus accredited certification body audit costs. The calculator advises confirming amounts with e-Stewards/BAN — [e-Stewards fee calculator](https://e-stewards.org/forms/e-stewards-fee-calculator/); [Nine Steps](https://e-stewards.org/certification-steps-to-certification)
- EN 50614:2020 (preparing WEEE for re-use) replaced PAS 141 and gives a framework for independent audit and certification — [Circular Online explainer](https://www.circularonline.co.uk/guidance/en-506142020-preparing-for-re-use-an-explanation/); [BSI Knowledge EN 50614](https://knowledge.bsigroup.com/products/requirements-for-the-preparing-for-re-use-of-waste-electrical-and-electronic-equipment)
- BSI Kitemark for refurbishers and remanufacturers: independent certification that refurbished or remanufactured IT "meets stringent quality, safety, and performance standards". Certification "will focus on the processes employed, rather than the end product" — [BSI Kitemark Certified Refurbisher](https://bsigroup.com/en-AU/Our-services/Product-Certification/industry-sector-schemes/kitemark-certified-refurbisher)
- Circular Computing holds the first BSI Kitemark for remanufactured laptops — [BSI case study PDF](https://www.bsigroup.com/globalassets/localfiles/en-gb/energy/circular-computing-case-study-web.pdf)
- Converge Technology Solutions earned a dual Kitemark (remanufacture and refurbishment) in January 2026 — [BSI press release](https://www.bsigroup.com/en-GB/insights-and-media/media-centre/press-releases/2026/january/converge-technology-solutions-achieves-dual-bsi-kitemark-certification/)
- TCO Certified Edge is a supplemental per-criterion layer on top of base TCO Certified. Verification methods vary by criterion — [TCO Certified Edge](https://tcocertified.com/?p=24073); [TCO criteria](https://tcocertified.com/about/criteria/)
- Swedish public procurement criteria for refurbished IT include refurbishing-process quality and secure data deletion — [Upphandlingsmyndigheten](https://upphandlingsmyndigheten.se/en/criteria/it-and-telecom/it-equipment/reused-or-remanufactured-it-equipment)

### Inferences
- ReLoop could map its passport fields to EN 50614 and Kitemark-style process evidence (erasure, functional test, battery, cosmetic grade). That gives a small shop a credible "certification-lite" without the audit cost. It does not replace certification, and claims should be worded carefully so they do not imply it does.
- Public procurement criteria (Sweden, Ireland's EPA GPP ICT 2024) ask for evidence of refurbishment quality and data deletion. Device-level records could help small refurbishers bid on public or NGO tenders, but this is inferred, not verified for Kosovo.

### Gaps
- TCO Certified Edge's refurbished-specific criteria and fees: not found.
- BSI Kitemark and EN 50614 certification fees: not public in the sources found.
- Exact e-Stewards fee amounts: not captured.

## 4. DPP SaaS providers: pricing, SME plans, blockchain

### Takeaway
There are two tiers. Enterprise DPP vendors (Arianee, Kezzler, iPoint and others) quote on request. A wave of 2025–26 SME DPP tools publishes monthly tiers from about €9 to €450, which works out to roughly €0.04–0.20 per passport per month at mid tiers. Circularise is unusual in publishing pricing, but only for battery passports. None of the published low-cost tools found is electronics- or refurbishment-specific, and most do not claim blockchain anchoring.

### Cited Findings
- Circularise (battery passports only): self-service at €420/month for 1,000 passports per year (overage €5.25 each) or €790/month for 5,000 per year (overage €2.00), on annual commitments. Enterprise is custom. Electronics and textiles are not covered by a plan, and the pricing page does not mention blockchain — [Circularise pricing](https://www.circularise.com/pricing)
- Third-party sites say Circularise's DPP spans automotive, electronics and packaging, with custom pricing — [Net Zero Compare](https://netzerocompare.com/software/circularise-digital-product-passports)
- Arianee: pricing not public. A reviewer infers custom enterprise SaaS pricing by volume and modules. It uses QR, NFC and unique links — [Net Zero Compare Arianee](https://netzerocompare.com/software/arianee)
- Kezzler: Digital ID for retail, automotive, pharma and food and beverage. Pricing not public; electronics not listed — [CB Insights / listings](https://www.cbinsights.com/company/circularise-1/alternatives-competitors)
- iPoint: pricing not public. Selected for the EC "Scale-Up Circular Business" project — [iPoint news](https://www.ipoint-systems.com/news/details/ipoint-receives-circular-economy-support-from-european-commission/)
- SME DPP tools with published tiers (from third-party listings, which may be outdated):
  - DPPora: free for 1 passport, Starter €15.83/month, Business €40.83/month (250 passports), Professional €82.50/month (1,000 passports) — [Capterra DPPora](https://www.capterra.com/p/10183861/DPPora/); [GetApp](https://www.getapp.com/all-software/a/dppora/)
  - WIARA: Starter €33/month, Growth €125/month, Pro €419/month, extra model passport €2.40 — [Capterra WIARA](https://www.capterra.com/p/10182732/Digital-Product-Passport-by-WIARA/)
  - PassportLab: Starter €149/month (100 active passports), Professional €449/month — [Capterra PassportLab](https://www.capterra.com/p/10042977/PassportLab/)
  - Pass-Tag: Starter 19/month (50 passports), Studio 49/month (150 passports); the currency is not stated in the snippet — [GetApp Pass-Tag](https://www.getapp.com/all-software/a/pass-tag-digital-product-passport/)
  - PassportEU (Shopify): Pro $19/month (500 passports), Business $49/month (2,000 passports) — [Shopify app](https://apps.shopify.com/passporteu-digital-passports)
  - DPPera: 119 PLN/month (50 passports), 349 PLN/month (500 passports) — [SourceForge DPPera](https://sourceforge.net/software/product/DPPera/)
  - Arkive: €299/month Starter, €999/month Growth — [Capterra Arkive](https://www.capterra.com/p/10046133/Arkive/)
  - Fleeta DPP Grid (Shopify) from $49/month — [Shopify](https://apps.shopify.com/dpp-grid). DPP-Tool from €9/month — [Slashdot](https://slashdot.org/software/p/DPP-Tool/)
- EU context: the European Commission launched the DPP Registry and a testing environment on 20 July 2026. It stores unique identifiers and metadata; the detailed data stays in the passports, which must be registered before products are placed on the EU market — [EC DPP Registry](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/dpp-registry_en); [Circular Economy Platform](https://circulareconomy.europa.eu/platform/fr/node/10178); [CMS law note](https://cms.law/en/int/legal-updates/key-development-in-the-eu-digital-product-passport-launch-of-the-dpp-registry)

### Inferences
- The low-cost DPP market already exists (€0–€50/month). ReLoop cannot win on "cheap DPP" alone. It has to win on fit for refurbished laptops: a per-unit (not per-model) serialized record, life-cycle events (intake, erasure, repair, battery, grade, resale), buyer verification and local-language UX.
- Most SME DPP tools are built for new-product brands (per-model passports, Shopify). A used laptop needs per-serial passports with events appended over time. That is a structural difference to emphasise.
- Being blockchain-anchored sets ReLoop apart from most cheap tools. It is weaker against Arianee or Compellio-style enterprise offerings, and buyers may not value "blockchain" in itself.

### Gaps
- Protokol, EON, TrusTrace, Tracey, Spherity, Minespider, Avery Dennison atma.io, Siemens and BCG-backed offerings: not researched (budget). Their pricing is very likely quote-only, but this was not verified.
- Whether any of the SME DPP tools above use blockchain: not verified.
- A CIRPASS provider list was not consulted.

## 5. Compellio: what it is, Registry/DCAP, business model, partners

### Takeaway
Compellio SA is a Luxembourg blockchain and tokenization deeptech company. It launched a DPP solution for circular supply chains in April 2023, built around ISO 59040 PCDS compliance, and has NGI/eSSIF-Lab, Luxembourg Ministry of Economy, PwC Luxembourg and Uni Systems ties. I could not verify the "Compellio Registry" or "DCAP" terminology, the underlying chain, or pricing from public sources: both Compellio domains failed to load.

### Cited Findings
- Compellio SA (Luxembourg) is the contact for the NGI eSSIF-Lab project "Product Circularity Data Sheets Digital Passport (PCDS-DP)". The project provides "blockchain-enabled verifiable data and verifiable credentials" using SSI components for trust in circular supply chains — [NGI funded solution](https://ngi.eu/funded_solution/essif_cfoc_01/)
- April 2023: Compellio launched a DPP solution for the circular economy for "industrial companies, auditors, and institutions" in circular supply chains, designed for compliance with the ISO 59040 PCDS standard — [Corporate News LU, April 2023](https://corporatenews.lu/en/archives-shortcut/archives/article/2023/04/compellio-drives-blockchain-innovation-with-a-new-digital-product-passport-solution-for-the-circular-economy). The URL now redirects to merkur.lu and was seen via search snippet only.
- Luxembourg Ministry of Economy support for a €600,000 blockchain R&D project (December 2020) — [Corporate News LU, 2020](https://corporatenews.lu/en/archives-shortcut/archives/article/2020/12/compellio-receives-financial-support-from-the-ministry-of-economy-of-luxembourg-for-a-600-000-r-d-project-in-blockchain)
- Joint Business Relationship with PwC Luxembourg on blockchain and digitalisation services — [Chronicle.lu](https://chronicle.lu/category/ict-services/27298-compellio-pwc-luxembourg-announce-blockchain-collaboration)
- Uni Systems acquired a minority stake to strengthen their partnership in asset tokenization — [Silicon Luxembourg](https://siliconluxembourg.lu/?p=81739); [House of Entrepreneurship / cc.lu](https://cc.lu/en/all-information/news/detail/uni-systems-acquires-minority-stake-in-compellio-strengthening-strategic-partnership-in-asset-tokenization)
- Joined Infrachain (Luxembourg blockchain community) alongside Nomadic Labs — [Chronicle.lu](https://chronicle.lu/category/innovation/35797-compellio-nomadic-labs-join-infrachain-to-foster-growth-sustainability-of-blockchain). Nomadic Labs is a Tezos core developer; any Tezos link is inference only.
- AlmaMint (2024): Compellio's service for tokenized, blockchain-verified educational credentials, used with the University of Luxembourg — [Chronicle.lu AlmaMint](https://chronicle.lu/category/ict-services/50090-almamint-launches-enabling-issuance-of-blockchain-verified-digital-certificates); [Silicon Luxembourg](https://www.siliconluxembourg.lu/compellio-launches-tokenized-educational-credentials-with-almamint/)
- CB Insights lists investors and backers as Uni Systems, NGI TrustChain and the Luxembourg Ministry of Economy — [CB Insights](https://www.cbinsights.com/company/compellio/alternatives-competitors)

### Inferences
- Compellio looks like a B2B infrastructure and tokenization provider (registry plus credentials), sold through partners such as PwC and Uni Systems, not a self-serve SME tool. ReLoop as an SME-facing application on top of Compellio fits that model. Pricing and terms for small-volume API use must be confirmed directly with Compellio.
- Its ISO 59040 PCDS orientation is aimed at manufacturers' circularity data sheets, not per-unit used-device histories. ReLoop extends it to a new segment.

### Gaps
- The "Compellio Registry" product page, the meaning of "DCAP", which blockchain(s) are used, and per-record pricing were not verified: compellio.com was blocked and compell.io refused the connection. The project team should source these from Compellio documentation directly.
- Electronics or refurbishment customers of Compellio: none found.

## 6. Startups doing passports or history records for used electronics

### Takeaway
The "Carfax for phones" niche exists and is led by Phonecheck's Device History Report. It focuses on phones and on locks, blacklist and theft status, not on refurbishment quality evidence for laptops. I found no laptop-specific, buyer-verifiable refurbishment passport for small shops.

### Cited Findings
- Phonecheck markets the "industry's first Carfax-like device history report" for used mobile devices: repair history, lost or stolen status, carrier financial locks — [Digital Journal PR](https://www.digitaljournal.com/pr/phonecheck-delivers-new-levels-of-transparency-for-buying-refurbished-mobile-devices-with-industrys-first-carfax-like-device-history-report); [Phonecheck blog](https://phonecheck.com/blog/understanding-a-device-history-report)
- Phonecheck also offers an IMEI checker and certified used devices — [Phonecheck IMEI checker](https://www.phonecheck.com/imei-checker)
- Swappie's buyer-facing evidence is a grade plus the claim that every phone is fully tested. No per-device public report was found — [Swappie Help](https://help.swappie.com/article/before-buying-faqs/)

### Inferences
- IMEI/blacklist checks do not apply well to laptops, which have no IMEI in most cases. Laptop history has to come from serial number plus refurbisher-recorded events. That makes a refurbisher-issued, tamper-evident record more necessary for laptops than for phones.

### Gaps
- CheckMEND, IMEI.info, Swappie's own reports, or any blockchain used-electronics passport startup (e.g. in EU Horizon pilots): not researched (search rate-limited and budget).

## 7. Positioning matrix (synthesis)

### Takeaway
ReLoop's realistic gap is a low-cost, per-device, buyer-verifiable refurbishment record for laptops, usable by a 5-person shop in a market without marketplace trust infrastructure. No cited competitor occupies that cell. Its differentiators should be price per device well below about $1, a QR code a buyer can check, Albanian/Serbian UX, and the ability to ingest existing evidence (erasure certificates, battery reports).

### Cited Findings (matrix; every price is cited in sections 1–6)
| Option | Price (public?) | Target customer | Evidence depth | Buyer-verifiable per device? | Fit for 5-person Kosovo shop |
|---|---|---|---|---|---|
| Back Market | ~10% commission + ~€50/month (third-party estimates; official % not public) — [Sacra](https://sacra.com/research/back-market) | Vetted pro refurbishers (1 in 3 accepted) | Platform charter, grade, battery floor | No (grade + warranty only) | Low (EU logistics, vetting) |
| Amazon Renewed | $39.99/month + referral fees — [Amazon](https://sell.amazon.com/programs/renewed) | Pro sellers meeting metrics | Program quality bar | No | Low |
| refurbed / Swappie | Seller fees not public | Pro refurbishers / own stock | Up to 40-step process; grades | No | Low |
| Blancco | ~$17.99/asset/year (CDW) or $999 for 50 drives (AWS) | ITAD and refurbishers | Erasure certificate (strong, one dimension) | Certificate yes; no public lookup verified | Medium (cost per device) |
| Phonecheck DHR | Not public | Phone buyers and sellers | Locks, theft, repair history | Yes (phones) | Low for laptops |
| R2v3 / e-Stewards / Kitemark / EN 50614 | R2v3 ~$16.5–45.5k per 3 years (unofficial); others not public | Facilities | Process audit | No (facility-level) | Very low |
| Circularise | €420–790/month (battery only) | Battery makers | Supply-chain data | Yes (passport) | Very low |
| SME DPP tools (DPPora, WIARA, PassportEU, etc.) | Free to ~€450/month | Brands, Shopify sellers | Per-model product data | Yes (QR) | Medium (cheap, but per-model, not refurbishment events) |
| Arianee / Kezzler / iPoint | Not public | Enterprise brands | Varies | Yes | Very low |
| ReLoop Passport (target) | To be set (should be well under Blancco's ~$18/device) | 1–10-person refurbishers | Per-serial events: erasure, tests, battery, parts, grade | Yes, anchored via Compellio | High if priced and localized right |

### Inferences
- Main differentiation: (1) per-serial, event-based history instead of per-model DPP; (2) buyer verification by QR without an account; (3) a price designed for low-margin emerging-market shops; (4) aggregation of evidence the shop already produces, such as a Blancco or free-tool erasure log and an OS battery report; (5) alignment with EN 50614 and the EU DPP registry model as a future export or B2B credential.
- Main risks: buyers may not value "blockchain" itself (frame it as "tamper-evident"). The evidence is self-attested by the shop, so it is only as trustworthy as the issuer unless spot checks or third-party attestations are added. The cheap DPP SaaS tools could add a refurbished template.

### Gaps
- No primary data on willingness to pay among Western Balkans refurbishers or buyers (outside this researcher's scope).
- Compellio's per-record costs are unknown, so the ReLoop unit cost floor cannot be computed.
