---
name: writing
description: "Writes and edits the words of a page, a blog post or article, an email, a proposal, an app's labels and messages. Use whenever those are written or rewritten, or the owner says they sound salesy. Not for ads or social posts (ads, social-post)."
---

# Writing

Write for someone skimming on a phone. They leave when they can't tell
what's in it for them. Say what the business does and what the reader gets,
in words a person would say out loud. Choose clear over clever.
Find what only this business could say: every piece has its own angle.

## Facts and voice

Use what the business has given: its notes (the app's `AGENTS.md` names
them) and what the person tells you. A guarantee, a price or a review goes
in as given. When the words need a fact the notes don't have, write a
`NEED:` line for the owner instead of a vaguer sentence. Never invent
customers, results, awards or urgency unless the owner asks for made-up
facts, and then say which are made up. Give a rating with its count and source.
A caveat goes in the terms or the footer.

Follow `brand/voice.md` where the app has one, but write plainer where the owner's own copy is
marketese. Keep their warmth and humour.

## The standard

1. **Keep a line only if it says** the reader's problem, what they get,
   why to believe it, or how little it takes.
2. **Lead with the value.** The first line says what this is and what the
   reader gets, before how it works. A page's headline names what is
   sold, so a stranger who reads nothing else knows.
3. **Be specific.** A real number, place or name says more than an
   adjective.
4. **One idea per sentence.** A second idea after a comma gets its own
   sentence or goes.
5. **Plain words,** contractions, no figures of speech.
6. **A heading says what the reader gets or names the thing to choose,**
   with no period.
7. **Say each fact once.** Each section adds something new.
8. **Vary the rhythm.** A list is as long as the real list.
9. **One action on a page, named by what the reader gets,** worded the
   same everywhere on it.
10. **Quote others exactly,** in quotation marks, credited as the source
    gives them.

The tells to avoid, and the check that names them: the `tropes` skill.

## Each kind of piece

- **A page:** decide what this reader needs to know and the order that
  makes it clear to them. The app's page skill has the rest.
- **An article:** answer the question in the first paragraph, as directly
  as the facts allow, then the steps or the detail. No opening about why
  the topic matters, no summary at the end.
- **An ad or a post:** the `ads` or `social-post` skill where the app
  carries it, not this one.
- **An email:** about one real thing, in the owner's voice: one reason to
  open it, in the subject line, and one thing to do.
- **An app's words:** what happened or what to do next, nothing more.

## Checking

Run the tells check (the `tropes` skill says how) and fix what it flags.

Then one cold read of what this turn changed:

1. Get the words alone. For a built page:
   `node .claude/skills/tropes/tropes.mjs --words dist/<page>.html > /tmp/<page>.md`.
2. Give a fresh sub-agent only that file, the notes (with `brand/voice.md`
   when there is one) and the `tropes` skill. It lists every line that should
   change as `| line, exactly | replacement, or CUT | why |`. Rules the
   page's skill sets still apply.
3. Apply the table in one pass. With no sub-agent, read it yourself as a
   stranger would, and say so.
