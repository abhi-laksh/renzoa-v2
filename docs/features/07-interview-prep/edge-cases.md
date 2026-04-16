# Edge Cases: Interview Preparation

---

## Generation

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | Resume has very little experience (student, first job) | LLM generates fewer behavioral questions, more situational and general. Answers reference academic projects, coursework, or volunteer work if present. |
| 2 | JD is for a highly specialized role (e.g., ML engineer) | Technical questions focus on JD-specific skills. If resume doesn't cover those skills, answers are honest: "While I haven't worked with X directly, my experience with Y is transferable because..." |
| 3 | Resume and JD are for different fields entirely | Questions still generated but answers will stretch to find connections. Low relevance is visible. Show note: "This role may not align closely with your current experience." |
| 4 | LLM generates fewer than 10 questions | Accept the output if >= 5 questions. Show note: "Fewer questions were generated due to limited data." If < 5, mark as `failed`. |
| 5 | LLM generates more than 15 questions | Truncate to 15 (take first N from each category proportionally). |
| 6 | LLM generates questions without suggested answers | Reject — retry with stricter prompt. Every question must have a `suggestedAnswer`. |
| 7 | LLM fabricates experience in suggested answers | Prompt explicitly forbids this. Answers should only reference data from resume sections. Post-MVP: validate references against actual resume content. |
| 8 | User generates multiple interview preps for the same resume + JD | Allow it — questions may vary slightly (temperature 0.3). Each gets a unique ID. |

---

## Display

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 9 | A category has 0 questions | Hide that category tab. Don't show empty sections. |
| 10 | Suggested answer is very long (300+ words) | Display full answer but collapsed by default. User clicks to expand. |
| 11 | Tips field is empty for a question | Don't show tips section for that question card. |
| 12 | User wants to practice without seeing the answer first | Answers are collapsed/hidden by default. User clicks "Show suggested answer" to reveal. |

---

## Authorization & State

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 13 | Source resume is deleted after interview prep was generated | Interview prep remains accessible with stored questions. Source reference shows "(Resume deleted)". |
| 14 | Source JD is deleted after interview prep was generated | Same as above — questions and answers are independent once generated. |
| 15 | User deletes interview prep while it's still generating | Set status to `failed`. Queue consumer skips writing if status is not `pending`/`generating`. |
