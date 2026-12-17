# CodeMind AI — Demo Script

Target duration: 3–4 minutes.

## 1. Introduce the problem (20 seconds)

"Traditional AI code review can repeat suggestions developers have already rejected and often lacks continuity with a developer's conventions. CodeMind AI adds persistent feedback memory to repository-aware code review."

## 2. Show the product (30 seconds)

Open the deployed CodeMind AI frontend and sign in with a demo account. Briefly show the account-scoped dashboard, then navigate to **Repositories**. A new account may show empty or zero-valued metrics until it has saved repositories and reviews; do not present mock figures as live activity.

## 3. Connect a repository (30 seconds)

Paste a small public GitHub repository URL and click **Connect**. Point out the repository name, default branch, stars, language list, and detected file paths. Private repositories are also supported when a request-scoped fine-grained GitHub token is supplied; use a public repository for the shortest demo.

## 4. Run repository analysis (60–90 seconds)

Click **Analyze repository**. Explain that the prototype selects up to 8 supported source files by default, retrieves those files from GitHub, recalls relevant Hindsight feedback for the signed-in developer, and sends bounded code/context to Groq for structured review. Show the number of files analyzed, total findings, severity, file locations, recommendations, and analysis limitations.

## 5. Demonstrate Hindsight memory (60 seconds)

Navigate to **AI Code Review** and submit a small, harmless code sample. Use the feedback controls on the returned findings:

1. Approve a clear, non-sensitive coding convention.
2. Reject a low-value recommendation that should not be repeated.
3. Explain that the backend retains both decisions in the current user's Hindsight bank.
4. Submit another review for the same language/repository context and show the memory indicator/count or the relevant saved feedback in **Memory**.

Do not claim a memory changed the model's output unless the before/after behavior is actually observed during the recording. A memory being recalled is evidence of retrieval; a visibly different recommendation is stronger evidence of learning.

## 6. Close with scope (20 seconds)

"CodeMind AI combines GitHub repository retrieval, bounded multi-file review, per-user persistent feedback, and human-reviewed fix pull requests. Private repositories can be accessed with a request-scoped fine-grained token. The current analyzer is bounded and is not a whole-program static data-flow engine."

## Recording checklist

- Use a small public repository with readable source files and a known issue or improvement opportunity.
- Create and test a demo account before recording; verify the Supabase redirect URL.
- Pre-test the Groq and Hindsight credentials and API quotas.
- Confirm the latest deployment is healthy and warm the Render free services before recording.
- Verify a feedback retain and subsequent recall with the same demo account.
- Clear browser notifications and close unrelated tabs.
- Hide terminal environment variables, API keys, access tokens, and private code.
- Do not display mock dashboard values as real account activity.
- Record a successful repository analysis and a real memory feedback cycle.
- Keep the submission video link and any required platform/room evidence with the final submission.
