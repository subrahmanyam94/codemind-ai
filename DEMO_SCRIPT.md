# CodeMind AI — Demo Script

Target duration: 3–4 minutes.

## 1. Introduce the problem (20 seconds)

"Traditional AI code review can repeat suggestions developers have already rejected and often lacks continuity with a team's conventions. CodeMind AI adds persistent developer feedback to repository-level review."

## 2. Show the product (30 seconds)

Open the deployed CodeMind AI frontend. Briefly show the dashboard, then navigate to **Repositories**. Explain that dashboard metrics are sample demonstration data; the repository analysis flow uses the submitted public GitHub URL.

## 3. Connect a repository (30 seconds)

Paste a small public GitHub repository URL and click **Connect**. Point out the repository name, default branch, stars, language list, and detected file paths.

## 4. Run repository analysis (60–90 seconds)

Click **Analyze repository**. Explain that the prototype selects a bounded set of supported source files, retrieves each file from GitHub, and sends it to Groq for structured review. Show the number of files analyzed, total findings, severity, file locations, recommendations, and analysis limitations.

## 5. Demonstrate Hindsight memory (60 seconds)

Use the existing code-review feedback controls:
1. Approve a clear, non-sensitive coding convention.
2. Reject a low-value recommendation that should not be repeated.
3. Explain that the backend retains both decisions in the Hindsight bank.
4. Run a subsequent review for the same language/repository context and show how recalled feedback is supplied to the model.

Do not claim a memory changed the model's output unless the before/after behavior is actually observed during the recording. Do not expose API keys or private code.

## 6. Close with scope (20 seconds)

"CodeMind AI demonstrates repository retrieval, bounded multi-file review, and persistent feedback learning. The current prototype supports public repositories and independent file reviews; private repository OAuth and cross-file data-flow analysis are future work."

## Recording checklist

- Use a public repository with a small number of readable source files.
- Pre-test Groq and Hindsight credentials and API quotas.
- Clear browser notifications and close unrelated tabs.
- Hide terminal environment variables and secrets.
- Avoid showing fictional dashboard metrics as live statistics.
- Record a successful repository analysis and a real memory feedback cycle.
- Include captions or a short explanation of the Hindsight steps if the recording is silent.
