# CodeMind AI — Submission Readiness

## Required content deliverables

The uploaded Content Submission Guide specifies one public English article (800–1,500 words) and one LinkedIn post per team member, plus one public 2–5 minute YouTube demo video per team.

- [x] Article draft prepared in [article.md](article.md). It is written from the repository's actual architecture and code; review it in your own voice before publishing.
- [x] Twenty title ideas prepared in [ARTICLE_TITLE_IDEAS.md](ARTICLE_TITLE_IDEAS.md). The selected title mentions Hindsight and does not mention the event.
- [x] LinkedIn post prepared in [linkedin-post.md](linkedin-post.md). Replace [ARTICLE URL] after publication. The repository link is included in the post body.
- [x] LinkedIn comment templates prepared in [LINKEDIN_COMMENTS.md](LINKEDIN_COMMENTS.md). Use the article URL in the first comment and the Hindsight GitHub URL in a separate comment.
- [x] Reddit link-post draft prepared in [REDDIT_POST.md](REDDIT_POST.md).
- [x] Video script and recording cues prepared in [VIDEO_SCRIPT.md](VIDEO_SCRIPT.md).
- [x] YouTube thumbnail prompt prepared in [YOUTUBE_THUMBNAIL_PROMPT.md](YOUTUBE_THUMBNAIL_PROMPT.md); attach an actual team member photo in Nano Banana.
- [ ] Edit the article in your own voice and insert actual product, code/terminal, and architecture screenshots.
- [ ] Publish the article publicly on Medium, Dev.to, Hashnode, Substack, or LinkedIn Articles. A Google Drive document link is not an acceptable article destination.
- [ ] Tag Code.in on LinkedIn and in the article, as requested by the organizer.
- [ ] Refresh the local pnpm lockfile after installing Supabase dependencies: run `pnpm install --no-frozen-lockfile` at the repository root, then verify the change is committed before using frozen installs.
- [ ] Publish the LinkedIn post, add the article URL as the first comment, and add the Hindsight GitHub repository link in a separate comment.
- [ ] Submit the article as a Link post to one of the organizer-listed subreddits: r/llmdevs, r/sideproject, r/aiagents, or r/aimemory.
- [ ] Record and publish one public 2–5 minute team video on YouTube, with a custom 16:9 thumbnail.
- [ ] Add final public article, LinkedIn post, Reddit post, and YouTube video URLs to the submission form.

## Product verification

- Supabase project provisioned in Mumbai; the user-scoped schema, anonymous-privilege restrictions, and same-owner review foreign key migrations are applied.
- GitHub Actions has passed backend tests, frontend lint, and the Next.js production build on the latest tested commits.
- Live signup, email confirmation, two-account RLS isolation, OAuth, and real Hindsight retain/recall still require production smoke tests.
- Render Blueprint configuration is committed, but public deployment and health checks have not yet been verified.
- The repository has no BAND SDK integration, agent-room recording, or room export. Check the event's separate BAND requirement and do not claim product integration without evidence.

## Important product limits

Repository analysis is bounded (8 files by default, API maximum 12), skips generated/dependency paths and large files, and is not whole-program static data-flow analysis. Private repositories require a request-scoped fine-grained GitHub token. Hindsight memory is per user, not a shared team workspace. AI findings and generated fixes require human review.

## Links

- Source: https://github.com/subrahmanyam94/codemind-ai
- Hindsight: https://github.com/vectorize-io/hindsight
- Hindsight docs: https://hindsight.vectorize.io/
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- Demo walkthrough: [DEMO_SCRIPT.md](DEMO_SCRIPT.md)
- Deployment: [DEPLOYMENT.md](DEPLOYMENT.md)

## Final submission links

- Live demo: **pending deployment and smoke test**
- Article: **pending publication**
- LinkedIn post: **pending publication**
- Reddit post: **pending publication**
- YouTube video: **pending recording and upload**
- BAND evidence/room export: **pending confirmation against the event's requirement**
