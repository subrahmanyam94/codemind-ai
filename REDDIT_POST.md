# Reddit link post draft

**Suggested title**

I built a code review agent that remembers developer corrections with Hindsight

**Suggested body**

CodeMind AI reviews a bounded selection of GitHub source files with Groq. The part I wanted to explore was what happens after a developer rejects a recommendation: should the next review start from zero again?

I added Hindsight as a persistent feedback layer. Developers can approve a convention or reject a recommendation; CodeMind stores that decision in a bank derived from the signed-in user's verified identity and recalls relevant feedback before a later review. The memory is per user, not shared across accounts.

The analyzer is deliberately bounded and does not perform whole-program static data-flow analysis. Generated fixes go to draft GitHub pull requests for human review.

Source: https://github.com/subrahmanyam94/codemind-ai

**Posting notes**
- Submit as a Link post to one of the organizer-listed communities: r/llmdevs, r/sideproject, r/aiagents, or r/aimemory.
- Use the public article URL as the link destination once published; follow each subreddit's self-promotion rules.
- Do not post the same link repeatedly across communities without checking their rules.
