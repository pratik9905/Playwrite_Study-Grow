# 📅 2-Week Study Plan

## How to Use This Plan

- Follow the topics day by day
- Each day: Read the doc → Study the test code → Do the practice task → Review interview Qs
- Hands-on practice is KEY — don't just read, RUN the tests!

---

## Week 1: Foundation

### Day 1: Setup + Playwright Basics

- [ ] Read: `docs/01-playwright-basics.md`
- [ ] Study: `tests/01-basics/first-test.spec.ts`
- [ ] Study: `tests/01-basics/selectors.spec.ts`
- [ ] Run: `npx playwright test tests/01-basics/first-test.spec.ts --headed`
- [ ] Practice: Add 2 new tests to first-test.spec.ts
- [ ] Review: 5 interview questions in the doc

### Day 2: TypeScript for Automation

- [ ] Read: `docs/02-typescript-for-automation.md`
- [ ] Study: `tests/01-basics/typescript-basics.spec.ts`
- [ ] Run: `npx playwright test tests/01-basics/typescript-basics.spec.ts`
- [ ] Practice: Create interface for API response + test
- [ ] Review: 5 TypeScript interview questions

### Day 3: Locators & Actions

- [ ] Read: `docs/03-locators-and-actions.md`
- [ ] Study: `tests/02-locators-actions/actions.spec.ts`
- [ ] Study: `tests/02-locators-actions/dynamic-elements.spec.ts`
- [ ] Run: `npx playwright test tests/02-locators-actions/ --headed`
- [ ] Practice: Write 3 tests with different selector strategies
- [ ] Review: Interview questions on selectors

### Day 4: Assertions + Waits

- [ ] Read: `docs/04-assertions.md`
- [ ] Read: `docs/05-waits.md`
- [ ] Study: `tests/03-assertions/assertions.spec.ts`
- [ ] Study: `tests/04-waits/waits.spec.ts`
- [ ] Run: `npx playwright test tests/03-assertions/ tests/04-waits/ --headed`
- [ ] Practice: Write tests using soft assertions + auto-waiting
- [ ] Review: Interview questions on assertions & waits

### Day 5: Page Object Model (POM)

- [ ] Read: `docs/06-page-object-model.md`
- [ ] Study: `pages/TodoPage.ts`, `pages/BasePage.ts`
- [ ] Study: `tests/05-pom/todo-pom.spec.ts`
- [ ] Run: `npx playwright test tests/05-pom/ --headed`
- [ ] Practice: Create a new page object for any website
- [ ] Review: POM interview questions

### Day 6: Fixtures, Hooks & Test Data

- [ ] Read: `docs/07-fixtures-and-hooks.md`
- [ ] Read: `docs/08-test-data-management.md`
- [ ] Study: `fixtures/custom-fixtures.ts`
- [ ] Study: `tests/06-fixtures-hooks/` and `tests/07-data-driven/`
- [ ] Run both test directories
- [ ] Practice: Create a custom fixture + data-driven test
- [ ] Review: Interview questions on both topics

### Day 7: Week 1 Revision + Practice

- [ ] Re-read cheat sheet: `docs/cheat-sheet.md`
- [ ] Attempt challenges 1-3 from `docs/challenge-mode.md`
- [ ] Re-run all tests from the week: `npx playwright test tests/01-basics/ tests/02-locators-actions/ tests/03-assertions/ tests/04-waits/ tests/05-pom/ tests/06-fixtures-hooks/ tests/07-data-driven/`
- [ ] Review any questions you struggled with

---

## Week 2: Advanced + Interview Prep

### Day 8: API Testing

- [ ] Read: `docs/09-api-testing.md`
- [ ] Study: `tests/08-api-testing/api.spec.ts`
- [ ] Run: `npx playwright test tests/08-api-testing/`
- [ ] Practice: Write 3 API tests (GET, POST, validation)
- [ ] Review: API testing interview questions

### Day 9: Cross-Browser + Parallel + Reporting

- [ ] Read: `docs/10-cross-browser-testing.md`
- [ ] Read: `docs/11-parallel-execution.md`
- [ ] Read: `docs/12-reporting.md`
- [ ] Run: `npx playwright test tests/09-cross-browser/`
- [ ] Run: `npx playwright test --reporter=html` → view report
- [ ] Run: `npx playwright test --workers=4`
- [ ] Review: Related interview questions

### Day 10: CI/CD + Advanced Topics (Part 1)

- [ ] Read: `docs/13-cicd-integration.md`
- [ ] Read: `docs/14-advanced-topics.md`
- [ ] Study: `.github/workflows/playwright.yml`
- [ ] Study: `tests/10-advanced/network-intercept.spec.ts`
- [ ] Study: `tests/10-advanced/mock-api.spec.ts`
- [ ] Run: `npx playwright test tests/10-advanced/`
- [ ] Practice: Write a network interception test

### Day 11: Advanced Topics (Part 2)

- [ ] Study: `tests/10-advanced/auth.spec.ts`
- [ ] Study: `tests/10-advanced/iframe.spec.ts`
- [ ] Study: `tests/10-advanced/multi-tab.spec.ts`
- [ ] Study: `tests/10-advanced/file-upload-download.spec.ts`
- [ ] Study: `tests/10-advanced/retry.spec.ts`
- [ ] Practice: Attempt challenges 4-6 from challenge-mode.md

### Day 12: Real-World Project

- [ ] Study: `tests/real-world-project/` (all 3 spec files)
- [ ] Study: `pages/` (all page objects)
- [ ] Run: `npx playwright test tests/real-world-project/`
- [ ] Practice: Add a new E2E test scenario
- [ ] Review: Framework design interview questions (Q31-Q40)

### Day 13: Interview Questions + Coding Challenges

- [ ] Read ALL: `docs/interview-questions.md` (50+ questions)
- [ ] Practice: Answer each question out loud (simulate interview)
- [ ] Attempt: 5 Easy + 3 Medium coding challenges from `docs/coding-challenges.md`
- [ ] Review: Scenario-based questions (Q51-Q56)

### Day 14: Final Revision + Mock Interview

- [ ] Re-read: `docs/cheat-sheet.md`
- [ ] Attempt: All remaining challenges from `docs/challenge-mode.md`
- [ ] Attempt: 2 Hard coding challenges
- [ ] Do a self-mock interview:
  - Pick 10 random questions from interview-questions.md
  - Answer each in 2 minutes (timed)
  - Record yourself if possible
- [ ] Run FULL test suite: `npx playwright test`
- [ ] Review HTML report: `npx playwright show-report reports/html-report`

---

## Daily Routine Template

```
⏰ Session Start (15 min):
   - Read the topic doc
   - Understand concepts

💻 Coding (30-45 min):
   - Study the test files
   - Run tests in headed mode
   - Complete the practice task

🧠 Interview Prep (15 min):
   - Review interview questions
   - Practice explaining concepts out loud

📊 End of Day (5 min):
   - Mark completed items above ✅
   - Note any concepts to revisit
```

---

## After Completing This Plan

1. **Keep practicing** — Automate a real website of your choice
2. **Contribute** — Create a GitHub repo with your framework
3. **Stay updated** — Follow Playwright releases and changelogs
4. **Mock interviews** — Practice with peers or record yourself
5. **Build confidence** — You've covered everything. Own it! 💪
