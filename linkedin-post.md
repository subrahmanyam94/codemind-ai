**Why does my code review agent repeat advice I already rejected?**

I built CodeMind AI to test a simple idea: code review should remember developer feedback across sessions.

• Approve a convention → retain it in the developer's Hindsight bank.
• Reject a suggestion → store that decision with context.
• Start another review → recall relevant feedback before Groq analyzes the code.
• Derive each memory bank from the verified user ID.
• Treat memory as context, never as a reason to ignore real bugs.

Repository analysis is bounded; proposed fixes go to draft PRs for human review.

Project: https://github.com/subrahmanyam94/codemind-ai

Article: [ARTICLE URL]

#AIAgents #Hindsight #AgentMemory #LLM