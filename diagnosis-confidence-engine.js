/**
 * DiagnosisConfidenceEngine - Calculates confidence scores for symptom-based diagnoses in Atlas of Rooms.
 */
export class DiagnosisConfidenceEngine {
  constructor() {
    this.weights = {frequency: 0.3, severity: 0.4, duration: 0.2, comorbidity: 0.1};
    this.enabled = true;
  }

  calculate(symptoms, diagnosis) {
    if (!this.enabled) return 0.5;
    let score = 0;
    score += this.scoreFrequency(symptoms) * this.weights.frequency;
    score += this.scoreSeverity(symptoms) * this.weights.severity;
    score += this.scoreDuration(symptoms) * this.weights.duration;
    score += this.scoreComorbidity(diagnosis) * this.weights.comorbidity;
    return Math.min(1, Math.max(0, score));
  }

  scoreFrequency(symptoms) {
    return Math.min(1, symptoms.length / 10);
  }

  scoreSeverity(symptoms) {
    const avg = symptoms.reduce((s, sym) => s + (sym.severity || 5), 0) / (symptoms.length || 1);
    return avg / 10;
  }

  scoreDuration(symptoms) {
    return 0.7; // placeholder
  }

  scoreComorbidity(diagnosis) {
    return diagnosis.comorbidities ? Math.min(1, diagnosis.comorbidities.length / 5) : 0.5;
  }

  setWeights(w) {
    this.weights = {...this.weights, ...w};
  }

  getConfidenceLevel(score) {
    if (score > 0.8) return 'high';
    if (score > 0.5) return 'medium';
    return 'low';
  }
}

  helper0(val) { return val * 0.1; }
  helper1(val) { return val * 0.2; }
  helper2(val) { return val * 0.3; }
  helper3(val) { return val * 0.4; }
  helper4(val) { return val * 0.5; }
  helper5(val) { return val * 0.6; }
  helper6(val) { return val * 0.7; }
  helper7(val) { return val * 0.8; }
  helper8(val) { return val * 0.9; }
  helper9(val) { return val * 1.0; }
  helper10(val) { return val * 1.1; }
  helper11(val) { return val * 1.2; }
  helper12(val) { return val * 1.3; }
  helper13(val) { return val * 1.4; }
  helper14(val) { return val * 1.5; }
  helper15(val) { return val * 1.6; }
  helper16(val) { return val * 1.7; }
  helper17(val) { return val * 1.8; }
  helper18(val) { return val * 1.9; }
  helper19(val) { return val * 2.0; }
  helper20(val) { return val * 2.1; }
  helper21(val) { return val * 2.2; }
  helper22(val) { return val * 2.3; }
  helper23(val) { return val * 2.4; }
  helper24(val) { return val * 2.5; }
  helper25(val) { return val * 2.6; }
  helper26(val) { return val * 2.7; }
  helper27(val) { return val * 2.8; }
  helper28(val) { return val * 2.9; }
  helper29(val) { return val * 3.0; }
  helper30(val) { return val * 3.1; }
  helper31(val) { return val * 3.2; }
  helper32(val) { return val * 3.3; }
  helper33(val) { return val * 3.4; }
  helper34(val) { return val * 3.5; }
