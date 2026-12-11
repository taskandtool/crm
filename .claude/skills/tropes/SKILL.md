---
name: tropes
description: "What clear, human copy and design leave out, and the check that finds it. Read before writing or designing a page, ad, post, email or article. Review against it before the owner sees anything, or when the owner says the work sounds or looks like AI."
---

# Tropes

Write and design to be understood at once by a person who has never heard
of this business and is looking at a phone. Make bold work first, then
check it against this page. The owner's word changes any line here.

Most of these marks appear where the writer lacked a fact. Fix one with
that fact and rewrite the whole sentence. A missing fact is a `NEED:` line.

## Words

- **Clear beats clever.** Say the plain claim in a whole sentence. Leave
  out puns, riddles, lines that set up a reveal, and pairs of clipped
  fragments ("Local shop. Experienced hands.").
- **A person does the verb:** the reader, the owner, the staff or "we".
  Models make things act: "The site emails your team." <!-- tropes-allow -->
  So "the quote is free" becomes "get a free quote". "Costs" is fine.
- **Say the claim.** Leave out the denial of something nobody suggested:
  "It's not a website builder. It's a growth engine." <!-- tropes-allow -->
- **Name the things.** Fit with no facts ("tailored to your needs"), praise
  with no evidence ("trusted") and reassurance nobody asked for ("no
  surprises") tell nothing. Give the service or the number, or cut it.
- **Use the literal verb.** A report is sent. It does not "land". <!-- tropes-allow -->
- **One idea to a sentence.** A second idea hung after a comma gets its own
  sentence or goes: "Insurance, made simple." <!-- tropes-allow -->
- **No em dashes.** Use a comma, a colon or a new sentence.

## Look

- **Every word is readable on a phone.** Small, thin or pale text is
  enlarged or cut. A small extra line is cut.
- **A heading stands alone.** Leave out the small faded label above it, the
  dot beside a label, the badge or pill, and numbers beside labels that
  mean nothing ("01 02 03").
- **Words belong to the design.** Leave out cards and panels that float
  over a picture, and a panel laid over a picture only to hold text.
- **A promotional picture sells.** Small print, terms and disclaimers live
  on the page it leads to.
- **Decoration has a reason.** Leave out the colour glow behind a section,
  glass panels, gradient text and the sparkle icon for AI.
- **The owner's photo is used as the file,** never redrawn by an image
  generator unless they ask for an edit.

## Facts

Nothing is made up. Every fact, number, price, date, review, quote and
piece of proof comes from the owner's notes. So does any customer or moment
described for colour. A generated person never stands in for a customer,
staff member or reviewer. Asked for a made-up review or a mockup, do it and
say which parts are made up.

## Reviewing ads and posts

Once, on the finished set. You made these, so a helper with fresh eyes
judges them. Give it only a copy of each picture 400px wide and the words
that go beside it. Ask it plainly:

- Is each one a good ad or post that an expert would publish?
- Is it clear, and is every word readable at a glance?
- Side by side, is each its own idea, or is the set one pattern repeated?

Make again, another way, each piece it would not publish.

## The script

- `node .claude/skills/tropes/tropes.mjs <file>` checks one finished page,
  post, article, ad or email. `--kind ad` adds Meta's rule against
  addressing the reader's own condition ("Struggling with debt?").
- `--scan <file or folder>...` checks every line the AI wrote anywhere.
- `--words <page.html>` prints a built page's words, to read cold.

An `error` fails the check. A `hint` is yours to judge. The script finds
em dashes and a few phrases, so read the work cold even when it is clean.
A phrase the owner insists on stays: mark the line `tropes-allow`, or
`data-lint-allow="<rule>"` on a website.
