// Amer Karim Reaction Rates - rates from concentration changes, orders, the rate constant and half-life (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function positive(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }

  // Average rate of a reaction between two readings: the change in concentration over the time.
  // Concentration in mol/dm3, time in seconds, the answer in mol/dm3/s and always positive.
  function averageRate(c1, c2, t1, t2) {
    var a = real(c1, 'التركيز الأول'), b = real(c2, 'التركيز الثاني');
    var t1s = real(t1, 'الزمن الأول'), t2s = real(t2, 'الزمن الثاني');
    if (t2s === t1s) throw new Error('الزمنين زي بعض، مفيش تغير يحسب');
    if (b === a) throw new Error('التركيز ما اتغيرش، فمعدل التفاعل صفر في الفترة دي');
    return Math.abs(b - a) / Math.abs(t2s - t1s);
  }

  // The rate of one substance from the rate of another through the mole ratio in the equation.
  // For 2 H2O2 -> 2 H2O + O2, giving 2 for the peroxide and 1 for the oxygen halves it.
  function rateOf(rate, coefficientGiven, coefficientWanted) {
    var r = positive(rate, 'المعدل');
    var a = positive(coefficientGiven, 'معامل المادة المعلومة');
    var b = positive(coefficientWanted, 'معامل المادة المطلوبة');
    return r * b / a;
  }

  // The order with respect to one reactant, from two experiments where only that reactant changed.
  // order = log(rate ratio) / log(concentration ratio).
  function orderFromRates(concentration1, rate1, concentration2, rate2) {
    var c1 = positive(concentration1, 'التركيز الأول');
    var c2 = positive(concentration2, 'التركيز الثاني');
    var r1 = positive(rate1, 'المعدل الأول');
    var r2 = positive(rate2, 'المعدل الثاني');
    if (c1 === c2) throw new Error('التركيزين زي بعض، فمينفعش نستنتج رتبة من التجربتين دول');
    var o = Math.log(r2 / r1) / Math.log(c2 / c1);
    // tidy the floating point noise so the page shows 0.5 rather than 0.5000000000000001
    o = Math.round(o * 1e9) / 1e9;
    var rounded = Math.round(o);
    return Math.abs(o - rounded) < 1e-6 ? rounded : o;
  }

  // The rate constant from a measured rate and the concentrations, given the orders.
  // rate = k [A]^m [B]^n, so k = rate / ([A]^m [B]^n).
  function rateConstant(rate, concentrations, orders) {
    var r = positive(rate, 'المعدل');
    if (!Array.isArray(concentrations) || !Array.isArray(orders)) throw new Error('التركيزات والرتب لازم يكونوا قوائم');
    if (concentrations.length === 0) throw new Error('لازم تركيز واحد على الأقل');
    if (concentrations.length !== orders.length) throw new Error('عدد التركيزات مش زي عدد الرتب');
    var divisor = 1;
    for (var i = 0; i < concentrations.length; i++) {
      divisor *= Math.pow(positive(concentrations[i], 'التركيز رقم ' + (i + 1)), real(orders[i], 'الرتبة رقم ' + (i + 1)));
    }
    return r / divisor;
  }

  // The rate law written the way it is written on paper, for the orders that were found.
  function rateLaw(orders, names) {
    if (!Array.isArray(orders) || !Array.isArray(names)) throw new Error('الرتب والرموز لازم يكونوا قوائم');
    if (orders.length !== names.length) throw new Error('عدد الرتب مش زي عدد الرموز');
    var parts = [];
    for (var i = 0; i < orders.length; i++) {
      var o = real(orders[i], 'الرتبة رقم ' + (i + 1));
      if (o < 0) throw new Error('الرتبة ' + o + ' مش مقبولة هنا');
      if (o === 0) continue;
      var name = String(names[i]);
      parts.push(o === 1 ? name : name + '^' + o);
    }
    return 'rate = k' + (parts.length ? ' ' + parts.join(' ') : '');
  }

  // The total order of a reaction.
  function totalOrder(orders) {
    if (!Array.isArray(orders)) throw new Error('الرتب لازم تكون قائمة');
    var sum = 0;
    for (var i = 0; i < orders.length; i++) sum += real(orders[i], 'الرتبة رقم ' + (i + 1));
    return sum;
  }

  // First order only: the half-life, which does not depend on the starting concentration.
  function halfLife(rateConstant) {
    return Math.LN2 / positive(rateConstant, 'ثابت المعدل');
  }

  // First order only: how much is left after a time, c = c0 e^(-k t).
  function concentrationAfter(initial, rateConstant, seconds) {
    var c0 = positive(initial, 'التركيز الابتدائي');
    var k = positive(rateConstant, 'ثابت المعدل');
    var t = real(seconds, 'الزمن');
    if (t < 0) throw new Error('الزمن مينفعش يكون سالب');
    return c0 * Math.exp(-k * t);
  }

  // First order only: the time to fall to a wanted concentration, t = ln(c0 / c) / k.
  function timeToReach(initial, wanted, rateConstant) {
    var c0 = positive(initial, 'التركيز الابتدائي');
    var c = positive(wanted, 'التركيز المطلوب');
    var k = positive(rateConstant, 'ثابت المعدل');
    if (c >= c0) throw new Error('التركيز المطلوب لازم يكون أقل من الابتدائي، وإلا الزمن صفر أو سالب');
    return Math.log(c0 / c) / k;
  }

  // How many half-lives a given fraction of the substance has taken.
  function halfLivesFor(fractionLeft) {
    var f = real(fractionLeft, 'النسبة الباقية');
    if (f <= 0 || f > 1) throw new Error('النسبة الباقية لازم تكون أكبر من صفر وأصغر من أو تساوي 1');
    return -Math.log2(f);
  }

  var api = {
    averageRate: averageRate,
    rateOf: rateOf,
    orderFromRates: orderFromRates,
    rateConstant: rateConstant,
    rateLaw: rateLaw,
    totalOrder: totalOrder,
    halfLife: halfLife,
    concentrationAfter: concentrationAfter,
    timeToReach: timeToReach,
    halfLivesFor: halfLivesFor
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ReactionRates = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);