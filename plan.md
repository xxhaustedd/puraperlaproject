# Plan – Clean Skin Ritual Advisor

*Note: I wrote this plan down after building most of the app. I did not draw a paper wireframe at the start.*

## Customer

Client: Pura Perla, a Macedonian organic cosmetics brand.
Users: its customers, who mostly use a phone and want to know which products suit their skin.

## Must-haves

- The client's questions in Macedonian, one at a time, with progress and a Back button
- No next question without an answer, with a clear message
- Early stop for normal skin
- The routine follows the client's rules (`getFlags`, `getRoutine`), 14 of 14 tests pass
- Product cards with name, orientation price, shop link and out-of-stock label
- Disclaimer (not medical advice) and a restart button
- The client's branding, works on a phone, live on Netlify

## Chosen extra

A downloadable ritual card: an image with the recommended product names that the customer can keep or share. It contains no prices, answers or skin profile.

## Wireframe: question → result

```
 QUESTION                        RESULT
+-------------------------+     +-------------------------+
|       PURA PERLA        |     |       PURA PERLA        |
|  Question 1 of 16       |     |  (✓) Your ritual        |
|  [=====-------------]   |     |  [chip] [chip]          |
|                         |     |                         |
|  Question text?         |     |  +-------------------+  |
|  [ Option 1           ] | --> |  | Product, price    |  |
|  [ Option 2         ✓ ] |     |  | Link to shop      |  |
|  [ Option 3           ] |     |  +-------------------+  |
|                         |     |  Disclaimer             |
|  [ Back ]    [ Next ]   |     |  [ Save my ritual ]     |
+-------------------------+     |  [ Start again ]        |
                                +-------------------------+
```
