# QA & Testing Checklist

Use this checklist to verify BlackSwan is stable before presenting.

## 1. Authentication
- [ ] **Sign Up**: Can a new user register?
- [ ] **Login**: Can an existing user log in?
- [ ] **JWT Tokens**: Does the session persist after a page refresh?

## 2. Agent Execution (Core Pipeline)
- [ ] **Identity Agent**: Does the profile update after onboarding?
- [ ] **Behavior Agent**: Does the Growth Score change if tasks are missed/completed?
- [ ] **Curator Agent**: Do personalized recommendations appear under "Curated For You"?
- [ ] **Planner Agent**: Are daily tasks populated in the right sidebar?
- [ ] **Reflection Agent**: Does submitting a reflection update the Weekly Reflection metrics?

## 3. Live Discovery Engine
- [ ] **News/Opportunity Fetching**: Do items appear under "Black Swan Opportunities"?
- [ ] **Graceful Degradation**: If you disable Wi-Fi (simulating an API failure), do cached opportunities load?

## 4. UI/UX & Demo Polish
- [ ] **Presentation Mode**: Does `Ctrl + Shift + P` successfully toggle full-screen mode?
- [ ] **Agent Progress Timeline**: Does the sequence load correctly on the initial dashboard render?
- [ ] **Future Self**: Does clicking "Meet Future Self" open the 12-month projection modal?
- [ ] **Responsiveness**: Does the sidebar hide correctly on mobile views?

## 5. Security & Edge Cases
- [ ] **Invalid Routes**: Does navigating to a non-existent route show a 404 cleanly?
- [ ] **Global Error Boundary**: If a component throws an error, does the "Recover & Continue" fallback UI appear instead of a blank screen?
