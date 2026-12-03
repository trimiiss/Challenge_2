/**
 * Fictional sample evidence documents for the demo. Every file states that it is fictional.
 * Brands, models, organisations and identifiers in the seed are invented.
 */
const HEADER = (title: string) =>
  `==============================================================
SAMPLE — FICTIONAL DEMO DOCUMENT — NOT A REAL RECORD
ReLoop Passport proof of concept (BlockJump Challenge 2)
==============================================================
${title}
`;

export const SAMPLE_FILES = {
  inspectionA: {
    filename: "inspection-RLP-demo-norda-book-14.txt",
    text:
      HEADER("Incoming inspection report — Norda Book 14 G3 (demo id NB14-DEMO-0001)") +
      `
Inspector (fictional): Workshop bench 2
Date: 2026-10-06

Power-on self test ........ pass
Display (14", no dead px) . pass
Keyboard / touchpad ....... pass
Wi-Fi / Bluetooth ......... pass
Ports (USB-C x2, USB-A) ... pass
Battery capacity .......... 71 % of design (replace recommended)
SSD SMART status .......... healthy, 9 % wear
Cosmetic .................. light scratches on lid
`,
  },
  repairA: {
    filename: "repair-record-battery-NB14-demo.txt",
    text:
      HEADER("Repair record — battery replacement") +
      `
Device: Norda Book 14 G3 (demo id NB14-DEMO-0001)
Date: 2026-10-08
Work: removed original 3-cell battery (71 % health), fitted new compatible 3-cell battery.
Old battery: sent to battery collection bin for recycling.
Post-repair battery health: 100 % (new cell), 0 charge cycles.
`,
  },
  qcA: {
    filename: "quality-check-log-NB14-demo.txt",
    text:
      HEADER("Final quality check log") +
      `
Device: Norda Book 14 G3 (demo id NB14-DEMO-0001)
Date: 2026-10-10
2-hour stress test ........ pass (max CPU 88 °C)
Battery rundown test ...... 7 h 40 min (web browsing script)
Data wipe ................. full-disk overwrite, verified
OS install ................ clean install, activated
Result: GRADE A — ready for resale
`,
  },
  warrantyA: {
    filename: "warranty-card-NB14-demo.txt",
    text:
      HEADER("Refurbisher warranty card") +
      `
Device: Norda Book 14 G3 (demo id NB14-DEMO-0001)
Warranty provider: ReLoop Demo Refurbishers (fictional)
Coverage: 12 months parts and labour, battery 6 months
Start: 2026-10-12   End: 2027-10-12
`,
  },
  supplierB: {
    filename: "supplier-declaration-VP15-demo.txt",
    text:
      HEADER("Supplier declaration (lot purchase)") +
      `
Lot: 12 business laptops, ex-office lease return (fictional supplier "Demo IT Leasing")
Includes: Vela ProBook 15 (demo id VP15-DEMO-0002)
Declared: devices were in office use 2021–2026, no liquid damage reported.
This declaration is the supplier's statement; it has not been independently checked.
`,
  },
  inspectionC: {
    filename: "inspection-AS13-demo.txt",
    text:
      HEADER("Incoming inspection report — Arkis Slim 13 (demo id AS13-DEMO-0003)") +
      `
Date: 2026-09-15
Power-on .................. pass
Display ................... 1 stuck pixel (lower right), acceptable for grade B
Battery capacity .......... 64 % of design
Keyboard .................. 'E' key sticky
Storage ................... 256 GB SSD, healthy
`,
  },
  repairC: {
    filename: "repair-record-AS13-demo.txt",
    text:
      HEADER("Repair record — keyboard and battery") +
      `
Device: Arkis Slim 13 (demo id AS13-DEMO-0003)
Date: 2026-11-20
Work: keyboard assembly replaced (compatible part), battery replaced (new compatible cell).
Post-repair battery health: 100 %.
`,
  },
} as const;

export type SampleKey = keyof typeof SAMPLE_FILES;
