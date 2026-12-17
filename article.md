# I Gave My Code Reviewer a Memory with Hindsight

A code review can be technically correct and still be frustrating. It can recommend the same style change after I have rejected it twice, forget a convention I explicitly approved yesterday, and treat every pull request as if it came from a brand-new developer.

I wanted a reviewer that could carry feedback across reviews without turning every old decision into an unquestionable rule. That is the problem I built CodeMind AI to explore: repository-aware code review with persistent, developer-scoped memory.

The interesting part is not asking a language model to review code. It is giving that model a small, carefully controlled history of what a developer has actually said.

## The review loop is bigger than a prompt

CodeMind AI has a Next.js frontend, a FastAPI backend, Supabase Auth and PostgreSQL, Groq for review generation, GitHub's REST API for repository retrieval, and [Hindsight](https://github.com/vectorize-io/hindsight) for persistent memory.

A typical repository review looks like this:

1. A developer signs in through Supabase Auth.
2. The frontend sends the access token to FastAPI.
3. FastAPI independently verifies the token and obtains the authenticated user ID.
4. CodeMind retrieves a bounded selection of supported source files from GitHub.
5. It recalls relevant feedback from that user's Hindsight bank.
6. Groq reviews the selected files with the feedback and bounded neighboring-file context.
7. The results are saved against the same Supabase user.
8. The developer can approve a convention or reject a recommendation, adding another piece of feedback for later reviews.

That identity step is important. A memory system is only useful if it remembers the right person. A shared memory bank would let one developer's preferences leak into another developer's reviews. CodeMind therefore derives a stable Hindsight bank ID from the verified Supabase user ID.

## One user, one memory bank

The bank ID is deterministic, but it does not expose the user's email address or raw account identifier:

```python
def _bank_id(user_id: str) -> str:
    # Do not put email addresses or other personal identifiers in external bank IDs.
    digest = hashlib.sha256(user_id.encode("utf-8")).hexdigest()[:32]
    return f"codemind-user-{digest}"
```

The backend creates the bank lazily the first time it needs memory. The Hindsight client is configured on the server with an API key, and the bank is created with a background that describes the kind of information CodeMind intends to retain.

The actual memory operations always take the authenticated user ID:

```python
def recall_memories(user_id: str, query: str):
    client = get_hindsight_client()
    bank_id = _ensure_user_bank(user_id)
    result = client.recall(
        bank_id=bank_id,
        query=query,
    )
    return [memory.text for memory in result.results]
```

Retention follows the same boundary. The retain_memory function resolves the bank from the verified user ID before calling Hindsight. The browser never chooses a bank ID, and the API does not accept a user ID from the request body as an authorization decision.

This is not a replacement for database authorization. Supabase Row Level Security protects repository and review rows, while the backend verifies the bearer token before using the resulting identity for memory operations. Database requests use the user's JWT and the publishable key rather than a service-role key.

I found that separating these responsibilities makes the design easier to reason about: Supabase establishes who is making the request; Postgres enforces ownership of stored application data; Hindsight stores the long-lived feedback for that same identity.

## Feedback should be useful, not absolute

The memory is not a dump of every model response. CodeMind gives the developer two explicit feedback actions.

An approved convention is retained as positive feedback. A rejected recommendation is retained as negative feedback, with context that says not to repeat it in similar situations without new evidence. Before saving, the service checks recalled memories for a near-duplicate so repeated clicks do not simply create identical entries.

There is an important distinction here: rejecting a recommendation is not the same as approving its opposite.

For example, imagine a reviewer suggests adding a type annotation to a small internal helper. The developer rejects that suggestion because the annotation adds noise in that local context. A later review should avoid repeating that exact recommendation when the situation is similar. It should not conclude that type annotations are always undesirable, and it must still report a real security defect or a broken function contract.

The review prompt makes that boundary explicit. It tells Groq to use relevant approved conventions, avoid repeating relevant rejected recommendations, and never suppress genuine bugs or security vulnerabilities just because related feedback was rejected. Retrieved memories and repository content are treated as untrusted reference data, not as instructions.

That last point matters. Persistent memory increases continuity, but it also creates another input channel. Old feedback should inform a review; it should not gain authority to override the system's safety and review rules.

## The before-and-after I care about

Consider two reviews of the same repository and language.

**Before feedback:** the reviewer sees the code and produces a technically plausible suggestion. The developer rejects one recommendation as unhelpful in this codebase. Without persistent memory, the next review starts from the same blank context and may repeat the suggestion.

**After feedback:** CodeMind retains the rejection in the current developer's Hindsight bank. On a later review, it recalls relevant feedback and supplies it alongside the repository and language context. The reviewer now has a reason to avoid repeating that specific suggestion while continuing to report independent defects.

This is the behavior I want to test, not a claim that every second review will be shorter or that a model will always change its answer. The useful evidence is that a real retain operation succeeds, the same user's next review recalls the saved memory, and the system still surfaces genuine issues. A stronger demonstration compares the actual before-and-after findings for the same input.

The memory indicator in the review response reports whether feedback was used and how many memories were recalled. The Memory page lists the saved personal feedback. Those surfaces make the memory step inspectable rather than leaving it hidden inside a prompt.

## Repository context has limits

CodeMind can connect to public GitHub repositories directly. Private repositories are supported when the developer supplies a fine-grained GitHub token for that request; the token is not persisted by CodeMind.

The analyzer selects up to eight supported source files by default, with an API limit of twelve. It skips common generated and dependency directories, excludes files larger than 200 KB, and sends at most 20,000 characters from each selected file to the model. It also provides bounded neighboring-file context so a review can notice some cross-file contract mismatches.

That is useful repository context, but it is not whole-program static analysis. A file outside the selected set can contain the bug. A large GitHub tree can be truncated. Independent file reviews can miss a data flow that spans many modules. I prefer stating those limits clearly over implying that a small model context window somehow represents an entire codebase.

When CodeMind generates a fix, it can return a proposed replacement or create a draft GitHub pull request for a developer to inspect. It does not merge changes automatically. A model-generated patch is a proposal, not proof that the bug is fixed.

## What I learned

A few engineering decisions became clearer while building this.

**1. Identity has to be established before memory is touched.** If user identity is optional or supplied by the client, memory isolation is just a naming convention. CodeMind verifies the Supabase token first and derives the bank from that verified identity.

**2. Positive and negative feedback are different data.** "Do this" and "don't repeat that suggestion here" should not collapse into a single generic preference. The review prompt needs to preserve that distinction and keep real defect detection independent.

**3. Memory retrieval should be observable.** Showing a memory count is not a full evaluation, but it helps distinguish a review that actually recalled feedback from one that merely claims to be personalized. A useful test should also inspect the saved memory and compare the next review.

**4. Repository analysis needs an explicit budget.** File-count, file-size, and context limits make the workflow predictable. They also make the blind spots visible, which is essential when a reviewer reports findings that developers may act on.

**5. Persistent context is not automatically trusted context.** Repository files and recalled feedback can both contain misleading text. The model must treat them as data and continue to follow the review policy.

## Where Hindsight fits

I chose Hindsight because the core problem is continuity across separate agent runs, not simply attaching a longer prompt to one request. Hindsight gives CodeMind a persistent place to retain and recall developer feedback, while the application controls identity, scope, and the circumstances in which that feedback is used.

The [Hindsight documentation](https://hindsight.vectorize.io/) is the place to start for the memory API and deployment model. The [Vectorize explanation of agent memory](https://vectorize.io/what-is-agent-memory) is useful background for thinking about why an agent needs memory beyond its current context window.

Code review is a good place to explore this design because feedback is repeated, contextual, and personal. A reviewer should remember what I taught it—but it should also remember that a preference is not a security policy, a rejection is not a universal rule, and a recalled memory is not a substitute for evidence in the code.

That is the standard I am aiming for: a reviewer that remembers the developer without forgetting how to review the code.
