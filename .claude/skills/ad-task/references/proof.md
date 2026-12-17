# Optional acceptance check

Use this on a local task when a changed or shared expectation could reuse an old result. Skip it for external records. The command reads stdin and writes only a JSON summary. It never changes the task or runs its checks.

1. Select an immutable identifier of what you tested, such as an artifact digest. Exclude the tracking document itself from this identity. Never use a moving label like HEAD. If the result depends on a fixture or environment, include their versions in that identity.
2. Pipe the task text to `node <skill-dir>/scripts/check-proof.mjs <target>`. Use the installed ad-task directory. The output follows checkbox order. The key is the SHA-256 of each trimmed expectation without the checkbox. Reordering and ticking a box preserve identity. Rewording needs new evidence.
3. For each measured result append a single line under a dated Notes entry. Replace all fields in `- Proof <key> <target> <pass|fail|pending> <result reference>`. Use the exact target from the run. Cite a retrievable test, observation or authorized decision. Never include credentials. Pending includes a missing human decision. Do not turn a failed run into a pass by editing its line.
4. Rerun against the current target. The last observation per key wins. Recheck a reinstated requirement or changed dependency even when the wording matches an earlier version. Record a pending observation as soon as a proof is invalidated. A newer target requires a new result or an explicit verified assessment of applicability.

Exit 0 means each criterion has a matching pass record. Exit 1 reports missing, stale, failed (`fail`) or pending coverage. Exit 2 means the input could not be checked. Use the standard Acceptance Criteria and Notes headings, one unique checkbox line per criterion and no HTML comments or fenced examples. For other formats, review manually.

Review the underlying evidence. This check cannot verify a reference's contents, authorship, the supplied target or the adequacy of a test. The task's existing completion rules still apply.
