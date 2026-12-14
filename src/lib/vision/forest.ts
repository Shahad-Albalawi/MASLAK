// The focus model (scikit-learn RandomForestClassifier, 400 trees) evaluated in the browser.
// public/models/focus_forest.json is exported from focus_model_v2.joblib by fixtures/export_models.py.
// Like scikit-learn, inputs are cast to float32 and a sample goes left when x <= threshold.

export type ForestJson = {
  features: string[];
  threshold: number;
  trees: { f: number[]; t: number[]; l: number[]; r: number[]; v: number[] }[];
};

export class Forest {
  readonly features: string[];
  readonly threshold: number;
  private trees: { f: Int16Array; t: Float32Array; l: Int32Array; r: Int32Array; v: Float64Array }[];

  constructor(j: ForestJson) {
    this.features = j.features;
    this.threshold = j.threshold;
    this.trees = j.trees.map((t) => ({
      f: Int16Array.from(t.f),
      t: Float32Array.from(t.t), // thresholds were stored as float32 values
      l: Int32Array.from(t.l),
      r: Int32Array.from(t.r),
      v: Float64Array.from(t.v),
    }));
  }

  /** P(distracted) for one row given in `features` order. */
  predict(row: number[]): number {
    const x = Float32Array.from(row);
    let sum = 0;
    for (const t of this.trees) {
      let n = 0;
      while (t.l[n] !== -1) n = x[t.f[n]] <= t.t[n] ? t.l[n] : t.r[n];
      sum += t.v[n];
    }
    return sum / this.trees.length;
  }
}
