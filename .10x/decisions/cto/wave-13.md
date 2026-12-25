# CTO: wave-13

**Date:** 2026-12-25 · **Spec:** `.10x/specs/2026-12-25-wave-13-design.md` (approved 2026-12-25,
"Spec is go", with unslop's craft pass on the pages)

## Problem
The package has the parts for a company's site but shows them a section at a time. An app that
needs an about page, a pricing calculator or a job application works out the composition itself:
which parts, in which order, how a form posts without a script, where a client file is needed.

## Build or buy
Build, inside the repo, nothing in the package: 17 pages as typed files, rendered by stories,
tested on every check. No dependency, no download, no size change.

## Direction
- The recipes are documentation that compiles. They import the package the way an app does.
- What the parts cannot do is written down as gaps, never patched into the package in this wave.
- The pages are held to unslop's craft rules (product-manager note): a recipe is copied, so its
  copy and composition become other people's sites.
