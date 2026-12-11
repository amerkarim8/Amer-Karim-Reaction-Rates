# Amer Karim - Reaction Rates

The rates chapter of the Thanawiya chemistry course as a working page: the average rate from two
readings, the rate of one substance worked out from another through the mole ratio, the order with
respect to a reactant from two experiments, the rate constant and the rate law, and the first-order
half-life with the concentration after a time.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **The average rate**: `|dC| / dt` from two concentration readings and two times, always positive
  whichever order the readings are typed in, and refused when the two times are the same.
- **The rate of another substance**: the mole ratio from the balanced equation, so 2 H2O2 -> 2 H2O + O2
  gives an oxygen rate at half the peroxide rate.
- **The order**: `log(rate ratio) / log(concentration ratio)` from two experiments that differ in one
  reactant only, giving a whole number for the usual cases and a half for a square root relationship,
  with the floating point noise tidied so the page prints 0.5 rather than 0.5000000000000001.
- **The rate constant**: `k = rate / ([A]^m [B]^n)` for any number of reactants, including the zero
  order case where the concentrations do not enter at all.
- **The rate law**: written out the way it is written on paper, `rate = k [A] [B]^2`, with the zero
  order terms dropped and the total order added up.
- **First order**: the half-life `ln2 / k` (the same whatever the starting concentration), the
  concentration after a time `c0 e^(-kt)`, the time to reach a wanted concentration, and how many
  half-lives a leftover fraction took.
- Refusals: a zero or negative rate, concentration or coefficient, times that are equal, a
  concentration that did not change at all, mismatched lists of concentrations and orders, and a wanted
  concentration above the starting one.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/reaction-rates.test.mjs` - the suite.

## License

MIT, Amer Karim.