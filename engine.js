
const OddsNovaEngine = {

  impliedProbability(odds) {
    if (odds <= 1) return 0;
    return (1 / odds) * 100;
  },

  fairOdds(probability) {
    if (probability <= 0 || probability >= 100) return null;
    return 100 / probability;
  },

  expectedValue(probability, odds) {
    const p = probability / 100;
    return ((p * odds) - 1) * 100;
  },

  classifyOdds(odds) {
    if (odds < 1.5) return "SMALL ODDS";
    if (odds < 3) return "MEDIUM ODDS";
    return "BIG ODDS";
  },

  bookmakerMargin(oddsList) {
    const total = oddsList.reduce((sum, odds) => {
      return sum + (odds > 1 ? 1 / odds : 0);
    }, 0);

    return (total - 1) * 100;
  },

  removeMargin(oddsList) {
    const probabilities = oddsList.map(odds => 1 / odds);
    const total = probabilities.reduce((a, b) => a + b, 0);

    return probabilities.map(probability =>
      (probability / total) * 100
    );
  },

  analyse(probability, odds) {
    const implied = this.impliedProbability(odds);
    const fair = this.fairOdds(probability);

    return {
      estimatedProbability: probability,
      bookmakerProbability: Number(implied.toFixed(2)),
      fairOdds: Number(fair.toFixed(2)),
      expectedValue: Number(
        this.expectedValue(probability, odds).toFixed(2)
      ),
      category: this.classifyOdds(odds)
    };
  }
};

window.OddsNovaEngine = OddsNovaEngine;
