import type { InspectionReport, SampleProduceItem } from '../types/inspection';

export const HERO_IMAGE_URL = '/src/assets/images/hero_produce_inspection_1795761188970.jpg';

export const SAMPLE_PRODUCE_ITEMS: SampleProduceItem[] = [
  {
    id: 'sample-apples',
    title: 'Honeycrisp Apples',
    subtitle: 'Clean skins, intact stems, high surface gloss',
    category: 'Fruit',
    imageUrl: '/src/assets/images/sample_apple_fresh_1795761189294.jpg',
    expectedCondition: 'High Freshness Candidate',
  },
  {
    id: 'sample-tomatoes',
    title: 'Vine Tomatoes',
    subtitle: 'Visible shoulder bruising and skin cracking on one fruit',
    category: 'Vegetable',
    imageUrl: '/src/assets/images/sample_tomato_blemish_1795761190376.jpg',
    expectedCondition: 'Surface Defect Sample',
  },
  {
    id: 'sample-bananas',
    title: 'Cavendish Bananas',
    subtitle: 'Advanced sugar spotting and localized tip bruise',
    category: 'Fruit',
    imageUrl: '/src/assets/images/sample_banana_spotted_1795761190633.jpg',
    expectedCondition: 'Ripeness & Bruise Sample',
  },
];

/**
 * Clearly labeled demonstration reports used ONLY when the user explicitly
 * loads sample demonstration data or when live AI analysis is unavailable.
 */
export const DEMONSTRATION_REPORTS: InspectionReport[] = [
  {
    id: 'demo-apple-001',
    batchCode: 'DEMO-APL-104',
    productName: 'Red Apples',
    variety: 'Honeycrisp',
    category: 'Fruit',
    grade: 'A',
    gradeLabel: 'Premium',
    freshnessScore: 94,
    freshnessExplanation:
      'Skin exhibits uniform red-blush pigmentation with natural lenticels, crisp stem attachment, green leaves, and zero visible bruising or soft decay.',
    ripenessStage: 'Optimal Ripe',
    defects: [],
    qualityAssessment:
      'Demonstration sample: Surface inspection shows intact cuticle and zero mechanical bruising. Suitable for top-tier fresh retail display without sorting intervention.',
    wasteReductionAction: 'Premium Retail Display · Standard Cold-Chain Distribution',
    storageConditions: {
      temperatureRange: '0°C – 2°C (32°F – 36°F)',
      humidityRange: '90% – 95% RH',
      shelfLifeEstimate: '21 – 30 days under refrigeration',
      ethyleneNote: 'High ethylene producer; store separately from leafy greens and cucumbers.',
      storageSummary: 'Store unwashed in perforated crisper drawers or ventilated cold storage.',
    },
    inspectedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    imageDataUrl: '/src/assets/images/sample_apple_fresh_1795761189294.jpg',
    isDemoData: true,
    confidenceNote:
      'Demonstration Data: Visual quality estimate only; does not replace physical penetrometer firmness or lab testing.',
  },
  {
    id: 'demo-tomato-002',
    batchCode: 'DEMO-TOM-209',
    productName: 'Vine Tomatoes',
    variety: 'Truss Red',
    category: 'Vegetable',
    grade: 'D',
    gradeLabel: 'Rejected',
    freshnessScore: 34,
    freshnessExplanation:
      'While the left tomato remains visually sound, the right tomato displays a dark depressed necrotic lesion and an open radial skin split exposing internal locular tissue.',
    ripenessStage: 'Overripe / Compromised',
    defects: [
      {
        id: 'demo-def-1',
        label: 'Dark Soft Rot Bruise',
        category: 'Decay / Bruising',
        severity: 'Severe',
        description:
          'Large sunken dark-brown lesion near the calyx indicating tissue breakdown and potential microbial ingress.',
        box_2d: [330, 505, 620, 725],
      },
      {
        id: 'demo-def-2',
        label: 'Radial Skin Split',
        category: 'Mechanical / Growth Crack',
        severity: 'Severe',
        description:
          'Deep vertical split along the pericarp exposing moist internal flesh, accelerating dehydration and spoilage.',
        box_2d: [340, 720, 665, 815],
      },
    ],
    qualityAssessment:
      'Demonstration sample: Batch contains a compromised fruit with severe skin rupture and decay. Immediate culling is required to prevent cross-contamination of adjacent vine fruit.',
    wasteReductionAction: 'Cull Compromised Fruit Immediately · Salvage Intact Left Fruit for Same-Day Use',
    storageConditions: {
      temperatureRange: '13°C – 16°C (55°F – 61°F) for intact fruit',
      humidityRange: '85% – 90% RH',
      shelfLifeEstimate: 'Reject compromised fruit; 2 – 3 days for separated intact fruit',
      ethyleneNote: 'Moderate ethylene sensitivity; keep separated from damaged fruit accelerating ripening.',
      storageSummary: 'Remove cracked/decayed specimen immediately; keep intact tomatoes stem-up at cool ambient temp.',
    },
    inspectedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    imageDataUrl: '/src/assets/images/sample_tomato_blemish_1795761190376.jpg',
    isDemoData: true,
    confidenceNote:
      'Demonstration Data: Visual quality estimate only; microbial safety cannot be confirmed from imagery alone.',
  },
  {
    id: 'demo-banana-003',
    batchCode: 'DEMO-BAN-317',
    productName: 'Bananas',
    variety: 'Cavendish',
    category: 'Fruit',
    grade: 'C',
    gradeLabel: 'Average',
    freshnessScore: 58,
    freshnessExplanation:
      'Peel shows widespread brown sugar spotting indicative of starch-to-sugar conversion and a localized dark impact bruise near the blossom tip.',
    ripenessStage: 'Peak / Consume Soon',
    defects: [
      {
        id: 'demo-def-3',
        label: 'Localized Impact Bruise',
        category: 'Mechanical Bruising',
        severity: 'Moderate',
        description:
          'Darkened circular tissue depression near the distal tip of the center banana.',
        box_2d: [365, 685, 480, 795],
      },
      {
        id: 'demo-def-4',
        label: 'Advanced Sugar Spotting',
        category: 'Ripeness Discoloration',
        severity: 'Minor',
        description:
          'Dense brown freckling across the upper peel surface signaling late-stage ripeness.',
        box_2d: [320, 290, 515, 650],
      },
    ],
    qualityAssessment:
      'Demonstration sample: Fruit has transitioned past peak retail shelf window due to impact bruising and heavy spotting, though internal flesh remains suitable for immediate culinary or bakery use.',
    wasteReductionAction: 'Discount Quick-Sale or Redirect to Smoothie / Bakery Processing',
    storageConditions: {
      temperatureRange: '13°C – 15°C (56°F – 59°F)',
      humidityRange: '85% – 95% RH',
      shelfLifeEstimate: '1 – 2 days at ambient temperature (freeze peeled for longer storage)',
      ethyleneNote: 'High ethylene emitter; isolate from ethylene-sensitive greens and avocados.',
      storageSummary: 'Consume within 48 hours or peel and freeze at -18°C to prevent food waste.',
    },
    inspectedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    imageDataUrl: '/src/assets/images/sample_banana_spotted_1795761190633.jpg',
    isDemoData: true,
    confidenceNote:
      'Demonstration Data: Visual quality estimate only; internal bruising depth requires physical inspection.',
  },
];
