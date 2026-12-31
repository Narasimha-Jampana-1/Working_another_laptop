# Short prompts for future changes

## 1. Change one feature

> Read my attached current files. Change [feature] in [file] at [section]. Keep all other behavior and numbering. Explain the reason in Roman Telugu. Return the full changed file and any required parent integration, separate CSS, one normal test and one edge test. Tell me what you actually verified.

## 2. Debug

> My first console error is [paste]. Steps to reproduce are [steps]. Expected [result]. Actual [result]. Locate the first failing file and numbered block. Explain the cause, fix only the affected code, preserve every other comment, and show how I can verify the fix. If evidence is missing, ask for the smallest relevant source section.

## 3. Full folder delivery

> Full folder mode. Use the approved scope and palette. Complete all agreed files and include professional README.md, docs/FLOW.md, docs/COMMENT-INDEX.md, docs/TESTS.md and docs/HANDOFF.md. Verify import paths and build from a clean extraction if possible. Return one downloadable ZIP, tree, setup commands, known limitations and per-file changes. Keep skipped features deferred. Do not deploy.

## 4. Continue in another LLM

> Read my attached source and handoff. Preserve stable anchors, Roman Telugu comments and separate JSX/CSS. Current project name [name]. Approved palette [hex values]. Last working screen [screen]. Last change [file and anchor]. Known error [error or none]. Skipped [items]. Next feature [feature]. Use the current files as the source of truth. Start at the first incomplete step. Ask before changing approved decisions.

## 5. Comment index template

| File | Anchor | Purpose | Called by | Quick test |
|---|---|---|---|---|
| UserDashboard.jsx | 13.4.12 | Open details | View Details button | Correct ID opens |
| App.jsx | 5.1 | Enforce stock | onAddToCart | Cannot add past stock |
| products_data.json | $.products[].stock | Available units | Product normalization | Zero disables Add |

## 6. Interview practice

> Ask me one question at a time about the feature I just built. Wait for my answer. Correct misunderstandings in Roman Telugu, then give a short professional English answer and a small change I can attempt independently.
