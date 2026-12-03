(function (root) {
  "use strict";

  function tokenize(text) {
    return (text.toLocaleLowerCase("es").normalize("NFC").match(/[\p{L}\p{N}]+/gu) || [])
      .filter((word) => word.length >= 2);
  }

  function ratio(numerator, denominator) {
    return denominator === 0 ? null : numerator / denominator;
  }

  function binaryMetrics(tp, fp, fn, tn) {
    return {
      accuracy: ratio(tp + tn, tp + fp + fn + tn),
      precision: ratio(tp, tp + fp),
      recall: ratio(tp, tp + fn),
      f1: ratio(2 * tp, 2 * tp + fp + fn),
    };
  }

  function confusion(examples, threshold) {
    const result = { tp: 0, fp: 0, fn: 0, tn: 0 };
    for (const example of examples) {
      const predicted = example.score >= threshold;
      if (example.label && predicted) result.tp += 1;
      else if (!example.label && predicted) result.fp += 1;
      else if (example.label && !predicted) result.fn += 1;
      else result.tn += 1;
    }
    return { ...result, ...binaryMetrics(result.tp, result.fp, result.fn, result.tn) };
  }

  function tfidf(documents, term) {
    const tokenized = documents.map(tokenize);
    const vocabulary = new Set(tokenized.flat());
    const documentFrequency = {};
    for (const word of vocabulary) {
      documentFrequency[word] = tokenized.filter((tokens) => tokens.includes(word)).length;
    }
    const idf = (word) => Math.log((1 + documents.length) / (1 + documentFrequency[word])) + 1;
    const values = tokenized.map((tokens) => {
      const counts = {};
      for (const word of tokens) counts[word] = (counts[word] || 0) + 1;
      const length = Math.sqrt(Object.entries(counts).reduce(
        (sum, [word, count]) => sum + (count * idf(word)) ** 2, 0,
      ));
      return length ? ((counts[term] || 0) * idf(term)) / length : 0;
    });
    return { n: documents.length, df: documentFrequency[term], idf: idf(term), values };
  }

  function multilabelMetrics(examples, classes) {
    const perClass = classes.map((label) => {
      const counts = { tp: 0, fp: 0, fn: 0, tn: 0 };
      for (const example of examples) {
        const actual = example.actual.includes(label);
        const predicted = example.predicted.includes(label);
        if (actual && predicted) counts.tp += 1;
        else if (!actual && predicted) counts.fp += 1;
        else if (actual && !predicted) counts.fn += 1;
        else counts.tn += 1;
      }
      return { label, support: counts.tp + counts.fn, ...counts,
        ...binaryMetrics(counts.tp, counts.fp, counts.fn, counts.tn) };
    });
    const totals = perClass.reduce((acc, row) => ({
      tp: acc.tp + row.tp, fp: acc.fp + row.fp, fn: acc.fn + row.fn,
    }), { tp: 0, fp: 0, fn: 0 });
    const macro = perClass.reduce((sum, row) => sum + (row.f1 ?? 0), 0) / classes.length;
    return { perClass, totals,
      micro: ratio(2 * totals.tp, 2 * totals.tp + totals.fp + totals.fn), macro };
  }

  function trainBernoulli(examples) {
    const tokenized = examples.map((example) => ({ label: example.label,
      words: new Set(tokenize(example.text)) }));
    const vocabulary = [...new Set(tokenized.flatMap((example) => [...example.words]))].sort();
    const parameters = [0, 1].map((label) => {
      const group = tokenized.filter((example) => example.label === label);
      if (!group.length) throw new Error("Se necesita al menos un ejemplo de cada clase.");
      const probabilities = vocabulary.map((word) =>
        (group.filter((example) => example.words.has(word)).length + 1) / (group.length + 2));
      return { prior: group.length / examples.length, probabilities };
    });
    return { vocabulary, parameters };
  }

  function predictBernoulli(model, text) {
    const words = new Set(tokenize(text));
    const known = model.vocabulary.filter((word) => words.has(word));
    if (!known.length) return null;
    const logScores = model.parameters.map(({ prior, probabilities }) =>
      probabilities.reduce((sum, probability, index) => {
        const present = words.has(model.vocabulary[index]);
        return sum + Math.log(present ? probability : 1 - probability);
      }, Math.log(prior)));
    const max = Math.max(...logScores);
    const weights = logScores.map((score) => Math.exp(score - max));
    return weights[1] / (weights[0] + weights[1]);
  }

  root.MLTeaching = { tokenize, binaryMetrics, confusion, tfidf, multilabelMetrics,
    trainBernoulli, predictBernoulli };
  if (typeof module !== "undefined" && module.exports) module.exports = root.MLTeaching;
})(globalThis);
