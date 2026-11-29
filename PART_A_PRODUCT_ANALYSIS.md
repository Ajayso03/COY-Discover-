# Coy --- Part A: Product Exploration & Feature Proposals

## 1. Objective

This document summarizes my exploration of the Coy application and
presents two proposed core features based on the five user journeys
specified in the assignment: phone OTP login, adding a crush, email
verification, the invite link, and the extra-slots screen.

The proposals focus on improving user engagement and supporting organic
growth while preserving Coy's privacy-first experience.

## 2. Product Exploration

### 2.1 Phone OTP Login

**What I observed** - The phone-number login process was
straightforward. - The OTP arrived almost immediately. - I did not
encounter any notable friction during authentication.

**Assessment**

The login flow provided a smooth entry into the application. Fast OTP
delivery and a simple authentication process kept the initial onboarding
experience uncomplicated.

### 2.2 Adding a Crush

**What I observed** - The option to add a crush was easy to find. - The
process used a phone number as the input. - The instructions were
clear. - The application explained the relevant privacy aspect. - I
received confirmation after completing the action.

**Assessment**

The flow was easy to understand and complete. The privacy explanation
was particularly relevant because adding a crush involves another
person's information and expectations of confidentiality.

### 2.3 Email Verification

**What I observed** - The purpose of email verification was clear. - The
verification email arrived quickly. - The verification link was easy to
understand. - Verification completed successfully. - The application
displayed a confirmation afterward. - A resend option was available.

**Assessment**

The verification process was clear and reliable during my test. The
confirmation and resend option helped make the process understandable
without unnecessary complexity.

### 2.4 Invite Link

**What I observed** - The invite option was easy to find. - Coy
generated a unique invitation link. - I could copy or share the link. -
Multiple sharing channels were available. - The invitation message was
clear. - I could not establish whether an invitation reward was
offered. - I did not notice any other issues.

**Assessment**

The invitation flow made it easy to share Coy with other people. The
unique link and multiple sharing channels provide a foundation for
referrals. The reward mechanism was not confirmed during my exploration,
so referral incentives are treated as a potential product opportunity
rather than a claim that Coy has no existing rewards.

### 2.5 Extra-Slots Screen

**What I observed** - The extra-slots option was easy to find. - The
purpose of additional slots was clearly explained. - Pricing was clearly
displayed. - The value of additional slots was understandable. - The
purchase flow was clear. - Free slot limits were clearly communicated. -
I did not make a purchase, in accordance with the assignment
instructions. - I did not notice any other issues.

**Assessment**

The extra-slots screen communicated its purpose, pricing and value
clearly during my exploration. I did not identify a usability issue in
this flow. It does, however, show that slots are a meaningful part of
Coy's product experience and creates an opportunity to connect user
engagement and referrals to the existing slot model.

## 3. Key Takeaways

The five journeys I tested were generally straightforward. I did not
encounter a major usability failure that would justify proposing a
redesign of the existing onboarding, verification, invitation or
extra-slots flows.

Instead, the observations suggest two opportunities for further product
development: - **Retention:** Give users useful reasons to return after
adding a crush. - **Acquisition:** Build on the existing invitation flow
to encourage more users to discover Coy.

These are product opportunities and hypotheses for validation, not
confirmed deficiencies in the current application.

## 4. Proposed Core Feature 1: Smart Crush Journey & Engagement Assistant

### 4.1 Overview

Introduce a privacy-first dashboard that helps users understand and
manage their Coy journey after they have added a crush. The feature
would provide useful status information, contextual guidance and
optional reminders without revealing another person's private activity.

### 4.2 User Problem and Opportunity

Coy's core interaction can involve a period between adding a crush and
receiving a mutual match. After completing the initial action, a user
may have limited reasons to revisit the application.

My exploration confirmed that adding a crush is straightforward and that
the application provides confirmation. It did not establish whether
users currently have a dedicated journey dashboard or engagement
assistant. This proposal therefore identifies an opportunity to support
the period after onboarding, rather than asserting that an existing
feature is missing.

### 4.3 Proposed Functionality

The feature could include: - **Personal activity overview:** A simple
view of the user's own activity, such as crushes they have added and
their available slots. - **Contextual guidance:** Short explanations of
how Coy works and what users can do next. - **Optional reminders:**
User-controlled reminders to revisit Coy, with sensible frequency
limits. - **Invitation prompts:** An optional way to invite friends who
may also be interested in joining Coy. - **Slot awareness:** A clear
view of the user's own slot usage and remaining capacity, consistent
with the existing slot rules.

### 4.4 Privacy and Safety Considerations

Privacy must remain central to this feature. - Do not reveal one-sided
likes or identify someone who has liked the user unless the interest is
mutual. - Do not imply that a particular crush has responded when no
mutual match exists. - Do not expose another person's activity, account
status or private information. - Make reminders optional and provide
controls to pause or disable them. - Avoid excessive reminders or
engagement mechanics that could pressure users.

### 4.5 Why This Feature Is Required

A more continuous post-onboarding experience could: - Give users a
useful reason to return after adding a crush. - Make the product journey
easier to understand. - Help users manage their own activity and
available slots. - Support retention without compromising Coy's privacy
promise.

### 4.6 Success Metrics

  -----------------------------------------------------------------------
  Metric                              Purpose
  ----------------------------------- -----------------------------------
  Day-7 retention                     Measures the percentage of users
                                      returning seven days after
                                      onboarding.

  Weekly active users                 Tracks recurring engagement with
                                      the application.

  Reminder engagement                 Measures whether optional reminders
                                      lead to meaningful return visits.

  Dashboard engagement                Measures usage of the journey
                                      overview and its guidance.
  -----------------------------------------------------------------------

The feature should be tested with a controlled rollout and compared with
an appropriate baseline to determine whether it improves retention.

## 5. Proposed Core Feature 2: Privacy-First Referral & Invite Rewards

### 5.1 Overview

Build on Coy's existing unique invitation links and multi-channel
sharing functionality by introducing a transparent referral programme.
Users could receive clearly defined benefits when their invitations
result in eligible new users joining Coy.

### 5.2 User Problem and Opportunity

My exploration showed that Coy already makes invitations easy to share.
I could find the invite option, generate a unique link and share it
through multiple channels. The invitation message was clear.

I could not establish whether a reward mechanism currently exists. This
proposal is therefore an opportunity to strengthen the existing referral
experience, subject to checking whether Coy already offers equivalent
functionality.

### 5.3 Proposed Functionality

The referral experience could include: - **Personal referral
dashboard:** A place to access the user's invitation link and understand
the referral programme. - **Transparent eligibility rules:** Clear
information about what counts as a successful referral and when a reward
is issued. - **Optional slot-based rewards:** For example, an eligible
referral could earn the inviter an additional crush slot, subject to
defined limits and programme rules. - **Progress visibility:** Aggregate
referral progress without exposing invitees' private activity. -
**Reward history:** A simple record of rewards earned and the conditions
associated with them.

A qualifying referral could require a new user to complete registration
and verification. The exact eligibility conditions should be defined by
Coy and communicated before users share invitations.

### 5.4 Privacy and Abuse Prevention

The referral system should be designed to avoid exposing sensitive user
activity or encouraging misuse. - Never reveal an invitee's crushes,
likes or matches to the person who invited them. - Do not disclose
whether an invitee has used Coy's private features. - Use clear
eligibility rules and reasonable referral limits. - Apply safeguards
against duplicate, self-referrals and automated abuse. - Explain how
referral information is used and retained. - Make rewards conditional on
transparent programme terms.

### 5.5 Why This Feature Is Required

A well-designed referral programme could: - Encourage existing users to
introduce Coy to their social circles. - Build on an invitation flow
that is already easy to use. - Create a measurable organic
user-acquisition channel. - Connect referral incentives with Coy's
existing extra-slot model. - Reduce reliance on paid acquisition if
referred users join and remain active.

### 5.6 Success Metrics

  -----------------------------------------------------------------------
  Metric                              Purpose
  ----------------------------------- -----------------------------------
  Invite conversion rate              Measures the proportion of
                                      invitations that result in eligible
                                      registrations.

  Referral activation rate            Measures how many referred users
                                      complete the required onboarding
                                      steps.

  Referred-user retention             Measures whether referred users
                                      continue using Coy after joining.

  Cost per acquired referred user     Helps compare referral acquisition
                                      costs with other acquisition
                                      channels.

  Referral abuse rate                 Monitors suspicious or ineligible
                                      referral activity.
  -----------------------------------------------------------------------

The programme should be evaluated not only by the number of invitations
sent, but also by the quality and retention of referred users.

## 6. Overall Product Rationale

The two proposals address complementary product objectives:

  -----------------------------------------------------------------------
  Proposed feature        Primary objective       Expected contribution
  ----------------------- ----------------------- -----------------------
  Smart Crush Journey &   Retention               Gives existing users
  Engagement Assistant                            useful reasons to
                                                  return and helps them
                                                  understand their own
                                                  journey.

  Privacy-First Referral  Acquisition             Encourages organic
  & Invite Rewards                                discovery through the
                                                  invitation mechanism
                                                  Coy already provides.
  -----------------------------------------------------------------------

Together, they could support a growth cycle in which users receive
ongoing value from Coy and may choose to invite others. This is a
proposed strategic direction, not a claim about Coy's current
performance.

## 7. Conclusion

My exploration of Coy's phone OTP login, adding a crush, email
verification, invite link and extra-slots screen was generally positive.
The flows I tested were easy to find and understand, and I did not
encounter a major usability issue.

Based on that experience, I recommend exploring two features: 1. **Smart
Crush Journey & Engagement Assistant** to strengthen post-onboarding
engagement and retention. 2. **Privacy-First Referral & Invite Rewards**
to build on Coy's existing invitation functionality and support organic
acquisition.

Both proposals should preserve Coy's central privacy promise: users must
never be shown another person's one-sided interest or private activity.
The proposals should also be validated against existing product
capabilities and user data before implementation.

------------------------------------------------------------------------

*Prepared from a hands-on exploration of the five Part A journeys
specified in the Coy SDE Intern Assignment. The extra-slots screen was
inspected only; no purchase was made.*

