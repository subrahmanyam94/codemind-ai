# I Used Hindsight to Make Code Reviews Remember Corrections

A code review agent can inspect a repository, find a possible bug, and explain a better implementation. But what happens after a developer rejects its recommendation? In a stateless workflow, that correction is easy to lose. The next review can make the same suggestion again.

I built CodeMind AI around a small but important idea: a review agent should be able to remember a developer's explicit feedback between sessions. The hard part was not adding more text to a prompt. It was deciding what deserves to become memory, whose memory it is, and how to use that memory without allowing a preference to hide a real defect.

## From repository review to a feedback loop

CodeMind connects to a GitHub repository, selects a bounded set of source files, and asks Groq to produce structured findings. The frontend displays findings with file paths and severity. A developer can approve a convention or reject a recommendation. CodeMind retains those decisions in Hindsight and can recall them during a later review.

The application is split into a few focused components:

- **Next.js** handles sign-in, repository selection, review results, and feedback actions.
- **FastAPI** verifies the Supabase access token and coordinates GitHub retrieval, model calls, and memory operations.
- **Supabase Auth and PostgreSQL** provide identity and account-scoped repository/review history, protected with Row Level Security.
- **GitHub's REST API** supplies repository metadata and source files, and receives draft fix pull requests.
- **Groq** generates structured code-review findings and proposed fixes.
- **Hindsight** stores and retrieves developer feedback across separate interactions.

This separation matters. A code review is an interaction. A developer preference is information that may remain useful long after that interaction ends. Hindsight gives CodeMind a persistent place to store that feedback instead of treating the latest request as the only source of context. The [Hindsight project on GitHub](https://github.com/vectorize-io/hindsight) and the [Hindsight documentation](https://hindsight.vectorize.io/) explain the memory layer used here.

## Memory has to belong to the right developer

My first design constraint was isolation. If two developers use the same application, one person's preferences must not silently influence another person's review.

CodeMind derives a Hindsight bank identifier from the authenticated Supabase user ID. It hashes the identifier rather than placing an email address or other personal identifier in an external bank name:

```python
def _bank_id(user_id: str) -> str:
    # Do not put email addresses or other personal identifiers in external bank IDs.
    digest = hashlib.sha256(user_id.encode("utf-8")).hexdigest()[:32]
    return f"codemind-user-{digest}"
```

The ID used here comes from the backend's verified authentication dependency. It is not accepted from a browser request. The bank is provisioned lazily on the first memory operation, and the service caches successfully created bank IDs within the running process.

The application applies the same ownership principle to stored review data. FastAPI verifies the bearer token against Supabase Auth, then makes database requests using that user's JWT. PostgreSQL Row Level Security scopes repository and review records to the verified user. The Hindsight bank is also selected server-side from that identity.

This is deliberately a per-user model, not shared team memory. Two developers working on one repository do not automatically share every preference. A shared organization memory would need explicit membership, authorization, and conflict-resolution rules; it should not happen accidentally because two accounts happen to review the same code.

## Turning corrections into durable feedback

I did not want every sentence in a review conversation to become permanent memory. CodeMind makes feedback explicit: the developer approves a convention or rejects a recommendation.

For an approved convention, the service checks whether a similar memory already exists before retaining it:

```python
def retain_approved_convention(user_id: str, content: str, context: str):
    existing_memories = recall_memories(user_id, content)
    if is_duplicate_memory(content, existing_memories):
        return {
            "saved": False,
            "message": "A similar convention already exists in your personal memory.",
        }

    retain_memory(user_id, content, context)
    return {
        "saved": True,
        "message": "Approved convention saved to your Hindsight memory.",
    }
```

Rejected recommendations use a separate path. The memory text records that the recommendation was rejected and says not to repeat it in similar situations without new supporting evidence. That context is important. A future review should be able to distinguish a developer's negative feedback from a convention they want followed.

The service then calls Hindsight's `retain` operation with the user's bank ID, content, and context. Later, `recall_memories` calls Hindsight's `recall` operation against that same bank. These are persistent operations: they do not depend on keeping the original browser conversation open.

## Recall happens before the next review

For repository analysis, CodeMind retrieves a bounded selection of source files. Before reviewing files for a given language, it recalls the current developer's relevant conventions and rejected recommendations:

```python
memories = await run_in_threadpool(
    recall_memories,
    user["id"],
    f"Approved coding conventions and rejected review recommendations "
    f"for {language} in repository {repository['name']}",
)
memory_by_language[language] = "\n".join(memories)
```

The recalled text is passed to the review function alongside the selected source file and bounded neighboring-file context. The model therefore has both the code under review and relevant developer feedback from earlier interactions.

Consider a concrete example. A TypeScript review recommends adding an explicit return type to a helper. The developer rejects that particular recommendation because, in that local context, it adds noise rather than useful clarity. In a stateless review, the next run has no record of the rejection and may repeat it. With CodeMind, the rejection can be retained in the developer's Hindsight bank and recalled for a later review in the same repository/language context. The aim is to reduce repeated unwanted advice. Whether the model actually changes its next recommendation must be shown in a real before-and-after run; the presence of a stored memory alone does not prove behavior changed.

There is a boundary I care about just as much: a rejected recommendation must not suppress a genuine defect. A preference about formatting is not a reason to ignore an authentication vulnerability. Retrieved memory is context for the reviewer, not a higher-priority instruction. Memory should improve relevance without overriding evidence.

## Bounded analysis is an intentional trade-off

The repository analyzer is not a full static-analysis engine. It selects up to eight files by default and accepts a maximum of twelve through the API. It skips common generated and dependency paths, excludes files above its size threshold, and caps the text sent for each selected file. It also supplies a bounded amount of neighboring-file context.

That makes the work predictable, but it creates blind spots. A bug whose cause and effect span files outside the selected set may not be detected. Each selected file is reviewed independently; CodeMind does not perform whole-program static data-flow analysis. Very large GitHub trees can also be truncated by the GitHub API.

CodeMind can generate a proposed file fix and create a draft GitHub pull request for human review. It does not merge generated code automatically. An engineer still needs to inspect the diff and run the repository's tests.

## What I learned

**1. Feedback needs an explicit action.** Persisting an entire conversation would create noise. A deliberate approve/reject action gives the memory layer a clearer signal about what the developer wants remembered.

**2. Identity is part of memory design.** A persistent memory system is also a data-isolation system. Deriving the bank from a verified identity is safer than trusting a client-provided bank name.

**3. Retrieval is not proof of learning.** A successful recall proves that stored context was retrieved. To claim that the agent adapted, I need to show a later review where the recalled feedback changes an appropriate recommendation while leaving real defects visible.

**4. Memory should be context, not policy.** A developer preference can guide style and trade-offs, but it must not outrank evidence of a correctness or security issue.

**5. State the scope plainly.** Bounded repository analysis is useful, but it is not whole-program analysis. A credible tool should tell developers what it did not inspect.

The broader idea behind [agent memory](https://vectorize.io/what-is-agent-memory) is that an agent should carry useful context from one interaction to the next. Code review is a practical place to test that idea because developers give repeated, specific feedback. My next validation step is to retain a convention, start a fresh review, confirm that Hindsight recalls it, and compare the resulting behavior—while checking that a second user's bank remains isolated.

I do not want CodeMind to agree with every developer decision. I want it to remember what the developer has already explained, while still pointing out problems that matter.
