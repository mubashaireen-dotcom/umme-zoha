export type AppSection = 'home' | 'scanner' | 'results' | 'history' | 'dashboard';

export type QualityGrade = 'A' | 'B' | 'C' | 'D';

export type DefectSeverity = 'Minor' | 'Moderate' | 'Severe';

export type FoodCategory =
  | 'Fruit'
  | 'Vegetable'
  | 'Leafy Green'
  | 'Root & Tuber'
  | 'Grain & Legume'
  | 'Herb & Spice'
  | 'Other Food';

export interface DetectedDefect {
  id: string;
  label: string;
  category: string;
  severity: DefectSeverity;
  description: string;
  /** Normalized coordinates [ymin, xmin, ymax, xmax] in 0..1000 scale */
  box_2d: [number, number, number, number];
}

export interface StorageConditions {
  temperatureRange: string;
  humidityRange: string;
  shelfLifeEstimate: string;
  ethyleneNote: string;
  storageSummary: string;
}

export interface InspectionReport {
  id: string;
  batchCode: string;
  productName: string;
  variety: string;
  category: FoodCategory;
  grade: QualityGrade;
  gradeLabel: 'Premium' | 'Good' | 'Average' | 'Rejected';
  freshnessScore: number;
  freshnessExplanation: string;
  ripenessStage: string;
  defects: DetectedDefect[];
  qualityAssessment: string;
  wasteReductionAction: string;
  storageConditions: StorageConditions;
  inspectedAt: string;
  imageDataUrl: string;
  isDemoData: boolean;
  confidenceNote: string;
}

export interface SampleProduceItem {
  id: string;
  title: string;
  subtitle: string;
  category: FoodCategory;
  imageUrl: string;
  expectedCondition: string;
}
