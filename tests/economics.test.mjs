import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculateMarket, calculateGdp, calculateInflation, calculateUnemploymentRate } from '../js/learning-calculations.js';
import { calculatePolicyScenario } from '../js/simulation.js';
import { businessDecision, consumerDecision, productionDecision, playMarket, policyEconomy, policyScenarios, labMarket } from '../js/studio-models.js';
import { extendedModels } from '../js/extended-models.js';
import { extendedSimulationMarkup } from '../js/lesson-journey.js';
import { caseLibrary } from '../js/case-library.js';
import { stories, compareStory } from '../js/story-data.js';
import { knowledgeNodes, relatedKnowledge, findKnowledge } from '../js/knowledge-map.js';
import { learningSummary } from '../js/learning-recommendations.js';
import { challenges, checkPrediction } from '../js/discovery.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJson = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' ≠ ' + expected);

test('market and macro indicators', () => {
  assert.equal(calculateMarket({ price: 20 }).state, 'equilibrium');
  assert.equal(calculateMarket({ price: 10 }).shortage, 40);
  assert.equal(calculateGdp({ consumption: 600, investment: 180, governmentSpending: 200, exports: 50, imports: 30 }), 1000);
  close(calculateInflation({ currentCpi: 126, previousCpi: 120 }), 5);
  close(calculateUnemploymentRate({ unemployed: 80, laborForce: 1600 }), 5);
  assert.throws(() => calculateInflation({ currentCpi: 100, previousCpi: 0 }), RangeError);
  assert.throws(() => calculateUnemploymentRate({ unemployed: 2, laborForce: 1 }), RangeError);
});

test('tax, subsidy and binding price controls', () => {
  const tax = calculatePolicyScenario('tax', 10);
  close(tax.buyerPrice - tax.sellerPrice, 10);
  close(tax.demand, tax.supply);
  close(tax.quantity, 50);
  close(tax.deadweight, 50);
  const subsidy = calculatePolicyScenario('subsidy', 10);
  close(subsidy.sellerPrice - subsidy.buyerPrice, 10);
  close(subsidy.quantity, 70);
  assert.ok(calculatePolicyScenario('ceiling', 10).gap > 0);
  assert.ok(calculatePolicyScenario('floor', 30).gap > 0);
});

test('roleplay, market and policy models', () => {
  const business = businessDecision(30, 30, 12, 100, 0, 10);
  assert.equal(business.profit, business.revenue - business.cost);
  assert.equal(consumerDecision(100, 5, 4).remaining, -10);
  assert.equal(productionDecision(0, 10).averageCost, null);
  assert.equal(playMarket(0, 'seller', 12, 5).quantity, 5);
  assert.equal(playMarket(0, 'seller', 50, 5).quantity, 0);
  assert.equal(playMarket(0, 'buyer', 0, 5).quantity, 0);
  for (let round = 0; round < 6; round++) {
    for (const role of ['buyer', 'seller']) for (let offer = 0; offer <= 50; offer++) {
      const r = playMarket(round, role, offer, 20);
      assert.ok(r.quantity <= r.trades && r.quantity <= r.market.stock);
      assert.ok(r.trades <= r.demandOrders && r.trades <= r.supplyOrders);
      assert.ok(r.unspent >= 0);
      if (r.quantity && role === 'buyer') assert.ok(r.marketPrice <= offer);
      if (r.quantity && role === 'seller') assert.ok(r.marketPrice - (r.market.tax || 0) >= offer);
      close(r.profit, r.revenue - r.cost);
    }
  }
  for (const relation of ['substitute', 'complement']) {
    for (const income of [-20, 0, 20]) for (const related of [-20, 0, 20]) for (const cost of [-10, 0, 10]) {
      const r = labMarket(income, related, cost, relation);
      close(r.quantity, r.demandIntercept - 2 * r.price);
      close(r.quantity, r.supplyIntercept + 2 * r.price);
    }
  }
  close(policyEconomy(0, 0, 0).gdp, 1000);
  for (const scenario of policyScenarios) {
    const r = policyEconomy(scenario.spending || 0, scenario.tax || 0, scenario.rate || 0, scenario);
    close(r.gdp, r.consumption + r.investment + r.government + r.netExports);
    close(r.priceLevel, 100 + 0.5 * (r.gdp - 1000));
  }
});

test('case library has valid answers, comparisons and links', () => {
  for (const item of caseLibrary) {
    assert.equal(item.options.length, item.reasons.length);
    assert.ok(item.answer >= 0 && item.answer < item.options.length);
    assert.ok(item.compare().every(m => Number.isFinite(m.before) && Number.isFinite(m.after) && m.unit));
    assert.ok(existsSync(root + item.link.split(/[?#]/)[0]));
  }
});

test('story comparisons retain units and use a shared index', () => {
  for (const story of stories) {
    assert.equal(story.series.length, 2);
    for (const series of story.series) {
      assert.equal(series.values.length, 6);
      assert.ok(series.unit && series.values.every(value => value > 0));
    }
    for (let start = 0; start < 6; start++) for (let end = start; end < 6; end++) {
      for (const series of compareStory(story, start, end)) {
        close(series.index[0], 100);
        close(series.change, series.index.at(-1) - 100);
      }
    }
  }
  assert.throws(() => compareStory(stories[0], 4, 2), RangeError);
});

test('knowledge links and recommendations use real lessons and assessed results', () => {
  const lessons = readJson('data/lessons.json');
  for (const node of knowledgeNodes) {
    assert.ok(lessons.some(lesson => lesson.id === node.lessonId), node.id);
    assert.ok(node.answer >= 0 && node.answer < node.options.length);
    assert.ok(relatedKnowledge(node.id).every(link => link.node && link.explanation));
  }
  assert.equal(findKnowledge('vi sao lam phat tang').id, 'inflation');
  const summary = learningSummary({
    lessons: [{ lessonId: 'micro-2-3', state: 'completed', lastScore: 0 }],
    attempts: [{ topic: 'Cung cầu', correct: false }, { topic: 'GDP', correct: true }],
    games: [{ round: 0, at: '2026-01-01T00:00:00Z' }]
  });
  assert.equal(summary.completed, 1);
  assert.equal(summary.next.id, 'demand');
  assert.equal(summary.topics.find(topic => topic.node.id === 'demand').total, 2);
  assert.equal(summary.history.length, 1);
});

test('discovery answers are computed from the same models used for exploration', () => {
  for (const challenge of challenges) {
    const answer = checkPrediction(challenge, 0).expected;
    assert.equal(checkPrediction(challenge, answer).correct, true, challenge.title);
    assert.equal(checkPrediction(challenge, '').valid, false);
    for (const value of [challenge.min, challenge.baseline, challenge.max]) {
      const result = challenge.evaluate(value);
      assert.ok(Number.isFinite(result.value) && result.metrics.every(([, n]) => Number.isFinite(n)));
    }
    assert.ok(existsSync(root + challenge.link.split(/[?#]/)[0]));
  }
});

test('curriculum coverage and interactive models', () => {
  const curriculum = readJson('data/curriculum.json');
  const lessons = readJson('data/lessons.json');
  const extendedLessons = readJson('data/extended-lessons.json');
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  assert.equal(lessons.length, 69);
  for (const course of curriculum) {
    for (const chapter of course.chapters) {
      assert.ok(lessons.some(lesson => lesson.courseId === course.courseId && lesson.chapterId === chapter.id), chapter.id);
    }
  }
  for (const lesson of extendedLessons) {
    assert.ok(lessons.some(item => item.id === lesson.id), 'extended supplement maps to real lesson: ' + lesson.id);
    const model = extendedModels[lesson.type];
    assert.ok(model, lesson.id);
    const defaults = Object.fromEntries(model.fields.map(([key, , value]) => [key, value]));
    assert.doesNotMatch(model.calculate(defaults) + extendedSimulationMarkup(lesson.type), /NaN|Infinity|undefined/);
    for (let mask = 0; mask < 2 ** model.fields.length; mask++) {
      const values = Object.fromEntries(model.fields.map(([key, , , min, max], index) => [key, mask & (1 << index) ? max : min]));
      assert.doesNotMatch(model.calculate(values), /NaN|Infinity|undefined/, lesson.id);
    }
    for (const [options, index] of [[lesson.quiz[1], lesson.quiz[2]], [lesson.prediction[1], lesson.prediction[2]]]) {
      assert.ok(Number.isInteger(index) && index >= 0 && index < options.length, lesson.id);
    }
    assert.equal(lesson.prediction[1].length, lesson.prediction[3].length);
  }
});

test('local HTML links and assets exist', () => {
  for (const file of readdirSync(root).filter(name => name.endsWith('.html'))) {
    const html = readFileSync(root + file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const path = match[1].split(/[?#]/)[0];
      if (!path || /^(?:https?:|mailto:|data:)/.test(path)) continue;
      assert.ok(existsSync(root + path), file + ' → ' + path);
    }
  }
});
