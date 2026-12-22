# Pura Perla – Clean Skin Ritual Advisor

A skincare advisor for Pura Perla, a Macedonian organic cosmetics brand. The customer answers a short questionnaire in Macedonian and gets a suggested routine made of real Pura Perla products.

**Live site:** https://puraperlaproject.netlify.app

## What it does

- Welcome screen, then one question at a time with a progress bar and a back button
- Normal skin gets the Basic routine straight away (the questions stop early)
- Result screen with a short skin profile and product cards: name, collection, orientation price, shop link and an out-of-stock label when needed
- **Extra feature:** download the routine as an image (ritual card). It contains no prices, answers or skin profile
- Works on phones and respects the "reduce motion" setting

## How the routine is chosen

1. `getFlags(answers)` turns the answers into true/false flags, such as `oily`, `pores` or `over20`.
2. `getRoutine(answers)` returns the Basic routine for normal skin.
3. Otherwise it checks the routine sets in the client's order (1, 2, 3, 4, 6, 5). A set matches when every flag in `needs` is true and no flag in `mustNot` is true.
4. The first matching set wins. If none matches, the Basic routine is used.

## Files

| File | Purpose |
|---|---|
| `app.html` | The page |
| `app.js` | Screens, buttons, result and ritual card |
| `logic.js` | `getFlags()` and `getRoutine()` |
| `styles.css` | Design and animations |
| `questions.js`, `products.js`, `rules.js` | Client data (not edited) |
| `test-cases.js` | 14 test cases from the client |
| `_redirects` | Opens `app.html` on the main address |

## Run and test

Open `app.html` in a browser. To test the routine logic, open the console (F12) and run:

```js
runTests(getRoutine)
```

Expected result: 14 of 14 tests passed.

## Note

This advisor gives general skincare suggestions, not medical advice. Prices are for orientation only; check puraperla.mk for current prices.
