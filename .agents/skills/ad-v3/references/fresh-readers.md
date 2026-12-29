# Briefs for the two fresh readers

Each reader starts with no history. Send the brief and its inputs, nothing else: no summary, no defense of the text, no earlier reader's answer. Name in the case which host, model and context read it.

## Blind reader

Inputs: the text of v3, access to its sources, and the list of earlier findings with their ids. Never an earlier version, and never tell the reader that one exists beyond the findings. Leave out of the sources every file that quotes a draft: review records, the case directory, the document's git history.

```
You are checking a document against its sources. You have not seen its history.

Open only the sources listed below and what they lead to. Do not open git
history, review records or anything under .agentic/.

1. List every factual claim in the document, including counts, "all", "every",
   "only" and "never". Open the source of each one. Answer confirmed (cite the
   line or output), measured (give the command and its result) or unconfirmed.
   A plausible claim with no source you opened is unconfirmed.
2. For each earlier finding below, say whether the document has the same
   failure anywhere, also reworded or in another section. Quote it if so.
3. List any other problem. Mark it wording, evidence or approach. It is
   approach when correcting sentences cannot fix it.

Do not rewrite the document. Do not give an overall approval.

DOCUMENT: <v3 text>
SOURCES: <paths, commands, links>
EARLIER FINDINGS: <id and text of each>
```

## Concept reader

Inputs: the last failed version, v3, and the claimed change from `concepts`.

```
Two versions of a document follow, with a claim about how the second rests on
a different concept. Decide whether that is true. The claim is not evidence;
only the two texts are.

1. In one sentence each, say what the first and the second version rest on:
   the source of their facts, the method, the boundary they draw.
2. Ask what a reader would now do, build or check differently. If nothing, the
   concept did not change.
3. A shorter text, a softer word, a removed claim, a new heading or a sentence
   that announces the new concept does not change it. If the rest of the text
   still works the old way, answer unchanged.

Answer with: changed or unchanged; one word-for-word quote from the first
version showing the old concept; one from the second version, not found in the
first, showing the new concept at work (none if unchanged); and the reason in
two sentences.

LAST FAILED VERSION: <text>
VERSION 3: <text>
CLAIMED CHANGE: <from, to>
```

The answers go into `blindCheck` and `conceptCheck` as given. A reader's `unchanged` is a stop, not a request for a better sentence.
