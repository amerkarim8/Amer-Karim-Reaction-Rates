import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const R = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the average rate between two readings", () => {
  close(R.averageRate(1.0, 0.6, 0, 20), 0.02, 1e-12, "1.00 down to 0.60 in twenty seconds");
  close(R.averageRate(0.6, 1.0, 0, 20), 0.02, 1e-12, "the same readings given the other way round");
  close(R.averageRate(0.5, 0.25, 10, 30), 0.0125, 1e-12, "over a window that does not start at zero");
  assert.throws(() => R.averageRate(1, 0.5, 5, 5), /الزمنين زي بعض/);
  assert.throws(() => R.averageRate(1, 1, 0, 10), /ما اتغيرش/);
});

test("the rate of one substance from another through the mole ratio", () => {
  close(R.rateOf(0.04, 2, 1), 0.02, 1e-12, "2 H2O2 -> O2 halves it");
  close(R.rateOf(0.04, 1, 2), 0.08, 1e-12, "the other way doubles it");
  close(R.rateOf(0.03, 1, 1), 0.03, 1e-12, "the same coefficient leaves it alone");
  assert.throws(() => R.rateOf(0, 1, 2), /أكبر من صفر/);
  assert.throws(() => R.rateOf(0.1, 0, 2), /أكبر من صفر/);
});

test("the order from two experiments that differ in one reactant", () => {
  assert.equal(R.orderFromRates(0.1, 2e-3, 0.2, 4e-3), 1, "double the concentration, double the rate");
  assert.equal(R.orderFromRates(0.1, 2e-3, 0.2, 8e-3), 2, "double the concentration, four times the rate");
  assert.equal(R.orderFromRates(0.1, 2e-3, 0.2, 2e-3), 0, "double the concentration, no change");
  assert.equal(R.orderFromRates(0.1, 2e-3, 0.2, Math.sqrt(2) * 2e-3), 0.5, "a square root relationship");
  assert.throws(() => R.orderFromRates(0.1, 2e-3, 0.1, 4e-3), /زي بعض/);
});

test("the rate constant from a measured rate and the concentrations", () => {
  close(R.rateConstant(4e-3, [0.2], [1]), 0.02, 1e-12, "first order in one reactant");
  close(R.rateConstant(8e-3, [0.2], [2]), 0.2, 1e-12, "second order in one reactant");
  close(R.rateConstant(6e-3, [0.1, 0.2], [1, 2]), 1.5, 1e-12, "first order in A and second in B");
  close(R.rateConstant(6e-3, [0.1, 0.2], [0, 0]), 6e-3, 1e-12, "zero order ignores the concentrations");
  assert.throws(() => R.rateConstant(1, [0.1], [1, 2]), /مش زي عدد الرتب/);
  assert.throws(() => R.rateConstant(1, [], []), /تركيز واحد على الأقل/);
});

test("the rate law written out, and the total order", () => {
  assert.equal(R.rateLaw([1, 2], ["[A]", "[B]"]), "rate = k [A] [B]^2");
  assert.equal(R.rateLaw([1], ["[A]"]), "rate = k [A]");
  assert.equal(R.rateLaw([0, 0], ["[A]", "[B]"]), "rate = k", "a zero order in everything leaves k alone");
  assert.equal(R.totalOrder([1, 2]), 3);
  assert.equal(R.totalOrder([1, 0]), 1);
  assert.throws(() => R.rateLaw([1], ["[A]", "[B]"]), /مش زي عدد الرموز/);
});

test("half-life and the concentration after a time, first order", () => {
  close(R.halfLife(0.0693), 10.0, 0.01, "a rate constant of 0.0693 per second gives about ten seconds");
  close(R.concentrationAfter(1, 0.0693, 10), 0.5, 0.001, "one half-life leaves half");
  close(R.concentrationAfter(0.8, 0.0693, 20), 0.2, 0.001, "two half-lives leave a quarter");
  close(R.concentrationAfter(0.5, 0.0693, 0), 0.5, 1e-12, "no time at all changes nothing");
  assert.throws(() => R.concentrationAfter(1, 0.0693, -5), /سالب/);
});

test("the time to reach a concentration, and how many half-lives a fraction took", () => {
  close(R.timeToReach(1, 0.25, 0.0693), 20.0, 0.01, "down to a quarter takes two half-lives");
  close(R.timeToReach(2, 1, 0.0693), 10.0, 0.01, "whatever the starting amount, halving takes one");
  assert.throws(() => R.timeToReach(1, 1, 0.0693), /أقل من الابتدائي/);
  close(R.halfLivesFor(0.25), 2, 1e-12, "a quarter left is two half-lives");
  close(R.halfLivesFor(0.5), 1, 1e-12, "half left is one");
  assert.throws(() => R.halfLivesFor(0), /أكبر من صفر/);
  assert.throws(() => R.halfLivesFor(1.5), /أكبر من صفر/);
});