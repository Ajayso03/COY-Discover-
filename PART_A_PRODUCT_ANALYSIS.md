# Part A: Product Analysis — Coy (`https://app.getcoy.com`)

## 1. Scope & Evidence Basis

This analysis is grounded strictly in the requirements and product flows specified in `Coy SDE Intern Assignment.pdf`:

- **Target Product:** Coy (`https://app.getcoy.com`)
- **Required Onboarding & Core Flows (from PDF):**
  1. Phone OTP login
  2. Adding a crush
  3. Email verification
  4. The invite link
  5. The extra-slots screen (*"look, but don't buy; you don't need to pay for this assignment"*)
- **Documented Core Promise (from PDF):** *"Never reveal who has liked the user unless it is mutual; this is the core promise of Coy."*
- **Product Context (from PDF):** Coy has an existing **"Home"** experience centered on private mutual crushes, alongside which a **"Discover"** swipe-based tab (Part B) is designed to operate.

> **Verification Boundary:** All statements labeled **PDF Requirement / Observed Scope** reflect details explicitly documented in the assignment brief. Sections labeled **Product, UX & Privacy Analysis** represent engineering and product-design analysis derived from those documented flows and privacy constraints—not unverified claims about live runtime UI copy, pricing, or uninspected screens on `https://app.getcoy.com`.

---

## 2. Flow-by-Flow Product, UX, Privacy & Edge-Case Analysis

### 2.1 Phone OTP Login
- **PDF Requirement / Observed Scope:** Users sign up and authenticate via Phone OTP login.
- **Functional & UX Analysis:**
  - Passwordless phone verification reduces sign-up friction on mobile-first consumer products and anchors each account to a real telecommunications identifier, raising the cost of creating throwaway or bot accounts.
- **Privacy, Matching & Edge Cases:**
  - **Zero Account-State Leakage:** Login and OTP request errors must not expose whether a phone number is already registered or whether someone has added that number as a crush.
  - **Normalization & Edge Cases:** Phone numbers should be normalized to E.164 format (handling country codes consistently) so a crush added with/without a country prefix still resolves to the same identity.
  - **Abuse & Reliability:** Requires per-number and per-IP OTP rate limiting, resend cooldown timers, and an account-recovery path if a user changes phone numbers.

### 2.2 Adding a Crush
- **PDF Requirement / Observed Scope:** Users can add a crush inside Coy, bounded by Coy's core rule that one-sided interest is never revealed unless mutual.
- **Functional & UX Analysis:**
  - Unlike passive swipe feeds, explicitly adding a crush is a high-intent action with higher social stakes (especially among peers, classmates, or existing contacts). Clear reassurance that the action stays invisible unless reciprocated is essential for user trust and conversion.
- **Privacy, Matching & Edge Cases:**
  - **Strict Mutual-Only Visibility:** If User A adds User B, User B must receive no notification, badge, hint, or API field indicating User A's interest unless User B independently adds/likes User A.
  - **Pending Non-User Crushes:** If a user adds someone not yet on Coy, the UI and response payload should behave identically to adding an existing user who has not reciprocated—otherwise the app leaks registration status.
  - **Anti-Probing / Enumeration Risk:** Without safeguards, a user could attempt to add and quickly remove different people to test who triggers an instant match. Slot caps and swap cooldowns mitigate brute-force probing.

### 2.3 Email Verification
- **PDF Requirement / Observed Scope:** Email verification is part of the core onboarding/verification journey alongside Phone OTP login and Adding a crush.
- **Functional & UX Analysis:**
  - Secondary email verification strengthens account integrity, enables fallback account recovery outside SMS, and reduces fake or duplicate accounts.
- **Privacy, Matching & Edge Cases:**
  - **Onboarding Drop-Off:** Forcing email verification before a user understands Coy's value can increase abandonment; clear progress feedback and frictionless resend/change-email controls are critical.
  - **Edge Cases:** Handling expired or single-use verification tokens, duplicate-email conflict errors (without leaking who owns the existing email), and delayed inbox delivery.

### 2.4 The Invite Link
- **PDF Requirement / Observed Scope:** Coy includes an invite-link flow (`The invite link`).
- **Functional & UX Analysis:**
  - Because Coy relies on **mutual** interest, growth depends on both sides of a potential match joining the platform. A lightweight shareable invite link lowers the barrier to bringing off-platform friends or crushes onto Coy.
- **Privacy, Matching & Edge Cases:**
  - **Critical Privacy Invariant:** An invite link—and its social link-preview metadata (`og:title`, `og:description`)—must **never** reveal or hint who specifically added the recipient as a crush, or even confirm that the sender has a crush on the recipient. Doing so would violate Coy's core promise on unreciprocated interest.
  - **Token & Abuse Safety:** Invite links should use opaque, non-sequential tokens (not raw phone numbers or predictable user IDs) and enforce spam/rate limits.

### 2.5 The Extra-Slots Screen
- **PDF Requirement / Observed Scope:** Coy includes a monetization/capacity screen (`The extra-slots screen`) where users can view extra-slot options.
- **Functional & UX Analysis:**
  - Limiting active crush slots creates both a natural **product constraint** (encouraging thoughtful, high-signal crush picks instead of indiscriminate liking) and a **monetization surface** for power users who want more simultaneous crushes.
- **Privacy, Matching & Edge Cases:**
  - **Privacy Connection:** Finite slots serve as a structural defense against enumeration attacks—unlimited free slots would allow an attacker to test dozens of contacts until finding mutual matches.
  - **Lifecycle Edge Cases:** Users need clear expectations around slot behavior: whether a slot is freed when a mutual match occurs, whether removed crushes have a cooldown before the slot becomes reusable, and graceful handling of cancelled or interrupted checkouts.

---

## 3. Proposed Core Features (Recommended Improvements)

> **Distinction:** The two features below are **proposed improvements** recommended for Coy based on the assignment flows and mutual-privacy model—they are not claims about features already implemented in `https://app.getcoy.com`.

### Feature 1: Anti-Probing Cooldowns & Automatic Slot Release on Mutual Match
- **Problem / Gap Identified:**
  - In a slot-limited mutual-crush product, two competing tensions arise: (1) if users can freely add and immediately remove crushes to cycle through contacts, they can probe for instant matches and infer one-sided likes; conversely, (2) if a matched crush continues to consume an active crush slot permanently, users hit paywalls even after succeeding.
- **Proposed Feature:**
  - Introduce a **minimum slot lock / cooldown period** (e.g., 24–72 hours before a newly added crush can be replaced) combined with **automatic slot release upon mutual match**, moving matched pairs out of active pending crush slots into **Matches**.
- **Why This Feature Is Required:**
  - **Protects Coy's Core Privacy Promise:** Prevents rapid add/remove enumeration attacks aimed at discovering who already likes the user.
  - **Improves User Fairness & Retention:** Rewards successful mutual matches by freeing the slot for future connections rather than penalizing active users.
- **Privacy & Edge Cases:**
  - Cooldown duration and error messages must be identical whether or not the target user has an incoming like.
  - Removing an unmatched crush after the cooldown ends silently deletes the one-sided edge with zero notification to the target.

### Feature 2: Privacy-Gated Match Icebreaker Notes (Revealed Only on Mutual Match)
- **Problem / Gap Identified:**
  - Because Coy strictly hides one-sided crushes and likes until both users reciprocate, newly matched users—whether matched via Home crushes, an invite link, or the Discover tab—can face post-match hesitation ("who messages first?") and lack shared context about why they connected.
- **Proposed Feature:**
  - Allow a user to optionally attach a short **pre-match note or icebreaker prompt** when adding a crush or liking a profile in Discover. The note is stored privately on the backend and **strictly withheld from all API responses until both users have liked each other**, at which point both users' notes (if provided) appear inside the **"It's a match!"** experience and Matches view.
- **Why This Feature Is Required:**
  - **Increases Match-to-Conversation Conversion:** Reduces cold-start friction after a mutual match with personal context.
  - **Preserves Zero One-Sided Leakage:** Reinforces Coy's value proposition—even rich context stays completely invisible unless interest is mutual.
- **Privacy & Edge Cases:**
  - Backend serializers (`GET /feed`, invite endpoints, pre-match `POST /swipe`) must never expose whether a target profile attached a note.
  - Enforce length limits, basic content moderation/reporting once matched, and immediate deletion if a user withdraws a pending like before a match occurs.

---

## 4. Optional Live Walkthrough Notes (For Final Personal Review)

Before final submission, if you complete a personal Phone OTP walkthrough on `https://app.getcoy.com`, you can append any UI-specific screenshots or exact copy observations below without altering the structural analysis above:

- **Phone OTP Login (Live UI Check):** *(Pending personal phone session)*
- **Adding a Crush (Live UI Check):** *(Pending personal phone session)*
- **Email Verification (Live UI Check):** *(Pending personal phone session)*
- **Invite Link (Live UI Check):** *(Pending personal phone session)*
- **Extra-Slots Screen (Live UI Check):** *(Pending personal phone session)*
