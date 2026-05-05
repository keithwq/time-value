# Membership And Monetization Branch Scope

## Purpose

This document defines the working scope of branch `work/membership-and-monetization`.

It answers three questions:

- What this branch is responsible for
- What phase-one work this branch should finish first
- What belongs to the broader membership theme but does not enter phase one

## Branch Definition

This is the **membership and value-added services** branch.

Phase one on this branch is narrower:

- free draft experience
- one-time free polish eligibility
- paid upgrade orders
- entitlement activation after order success

In short:

> The branch theme is membership and monetization; phase one delivers value-added services plus in-app order flow.

## Branch Responsibilities

This branch owns all work directly related to:

- free and paid entitlements
- value-added services
- future membership entitlement definitions
- product / order / purchase / entitlement records
- monetization-related backend APIs
- monetization-related schema changes
- monetization-related tests
- monetization-related documentation

This branch decides:

- what is sold
- what counts as an entitlement
- how entitlements are checked
- how orders activate entitlements

## Phase-One Scope

Phase one does **not** implement a full membership system.

Phase one only closes the value-added-service loop:

- free readable draft, not summary preview
- free draft target length `1200-1500` Chinese characters
- one free polish chance per user
- two paid upgrade lines:
  - `theme_expansion`
  - `memoir_expansion`
- in-app orders that unlock the purchased upgrade

Phase-one target:

> Let a user get a free draft, choose an upgrade, create an order, and unlock the upgrade after success.

## Membership vs. Phase One

Membership is still part of this branch's long-term theme.

But the following items are **later-phase membership work**, not phase one:

- member tiers
- monthly membership
- yearly membership
- auto-renewal
- long-lived account-level entitlements

These items stay under this branch's broader topic, but they must not be mixed into the current implementation batch.

## Out Of Scope For This Branch

The following do not belong to this branch:

- Docker / Nginx / deployment templates
- production smoke setup
- environment bootstrap unrelated to monetization
- infrastructure-only cleanup
- deployment docs unrelated to monetization logic
- ghostwriting workflow
- publishing workflow
- offline activity workflow

Those belong in release/infrastructure work or a future separate business branch.

## Boundary With Infra And Release

`work/membership-and-monetization` owns:

- monetization rules
- entitlement definitions
- order and purchase logic
- entitlement checks
- monetization APIs / schema / tests / docs
- migrations and seeds that exist only for monetization

`work/infra-and-release` owns:

- Docker and compose setup
- production compose files
- Nginx config
- deployment environment examples
- deployment documentation
- service startup / SSL / proxy / go-live verification

One-line split:

> Monetization decides what is sold and how it is unlocked; infra decides how the system is deployed and served.

## Required Cleanup Before Further Implementation

Before continuing implementation, this branch must finish a cleanup pass that removes old phase-one wording and keeps only one phase-one baseline.

That cleanup must do all of the following:

- remove the old `>= 3000 chars for free polish` wording
- remove `download_service` as a phase-one core upgrade path
- remove `polish_service` / `download_service` as the defining business language of phase one
- align PRD, API doc, schema notes, task list, and branch-scope doc to one baseline

The single allowed phase-one baseline after cleanup is:

- free readable draft: `1200-1500` chars
- free polish: `1` chance per user
- paid upgrade lines:
  - `theme_expansion`
  - `memoir_expansion`
- activation method: in-app order success

## Acceptance

This branch is correctly scoped only when all of the following are true:

- it can be described as the membership and monetization branch
- its phase-one goal is clearly narrower than the whole branch theme
- documents no longer contain conflicting phase-one rules
- new changes do not drift back into release/infrastructure work

Fixed acceptance sentence:

> This is the membership and monetization branch; phase one first delivers value-added services plus in-app order flow.
