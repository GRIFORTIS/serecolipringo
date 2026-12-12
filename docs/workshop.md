# TABConf 8 Workshop

This is a non-normative record of the workshop where the Serecolipringo questionnaire was first drafted in public. [SPEC.md](../SPEC.md) is authoritative for the questions, scores and floors used today.

## Summary

- On 13 October 2026, during the TABConf 8 Builder Days in Atlanta, a 75-minute workshop in the Hacker room set out to build an open questionnaire that scores one pile of funds across the seven domains. The session was [TABConf 8 workshop #78](https://github.com/TABConf/8.tabconf.com/issues/78).
- Participants worked in this repository's public issues: one anchor issue per domain, and one issue per proposed question, filed through a form for each domain.
- 18 people, in 6 groups each filing under one GitHub account, drafted seven questions in the room, covering every domain but Privacy, and left critique comments on two of them. The facilitator filed one more draft on 31 October. No draft reached `status: accepted`.
- Serecolipringo v0.1.0, defined in [SPEC.md](../SPEC.md), was written after the workshop. It keeps the workshop's seven domains and its rules for a question, and every topic the drafts raised is covered by a question or a computed measure in it.

## How it ran

The room split into tables, each owning one domain. Each domain had an anchor issue with its domain question and suggested factors ([Security](https://github.com/GRIFORTIS/serecolipringo/issues/3), [Resilience](https://github.com/GRIFORTIS/serecolipringo/issues/4), [Coercion](https://github.com/GRIFORTIS/serecolipringo/issues/5), [Liquidity](https://github.com/GRIFORTIS/serecolipringo/issues/6), [Privacy](https://github.com/GRIFORTIS/serecolipringo/issues/7), [Inheritance](https://github.com/GRIFORTIS/serecolipringo/issues/8), [Governance](https://github.com/GRIFORTIS/serecolipringo/issues/9)). Nobody needed repository permissions beyond opening and commenting on issues.

The work was planned in three rounds:

1. **Build.** Each table read its anchor and filed one issue per proposed question, using its domain's form.
2. **Critique.** Tables moved to another domain and commented on its drafts.
3. **Merge.** GitHub issues can't be merged, so merging meant: revise the strongest draft, label it `status: accepted`, close overlapping drafts as duplicates, and list the accepted issue on the domain anchor.

The build round produced the seven drafts and the critique round two comments. No merge took place: every draft is still labeled `status: draft`.

### Domain questions and suggested factors

| Domain | Domain question | Suggested factors |
| --- | --- | --- |
| Security | If someone gets hold of some of your material, can they still spend? | Generation (entropy source, offline or online) · exposure (has a key or backup ever touched an online device, a photo, a cloud) · access protection (PIN, passphrase stored apart) · structure (how many independent pieces are needed, how spread out) |
| Resilience | Can you actually recover after a device dies, a file corrupts, a house is gone, or years pass without anyone touching the setup? | Medium (paper, laminated, steel) · copies and places · completeness (seed, passphrase, descriptor, derivation info) · vendor independence · tested (last real restore or audit) |
| Coercion | Can someone force a spend out of you right now, under pressure? | Who can move it alone and how fast · buffer or decoy available · material out of the owner's reach · built-in delay · duress protocol known to custodians |
| Liquidity | Can you actually spend when life requires it, without giving up and taking a shortcut that undoes everything else? | Time to spend · people, places and devices needed · how recently the routine was practiced · fallback if one device fails |
| Privacy | Can an outside observer tell you're a holder, size your stash, or trace what you do with it? | Holder exposure (KYC, who knows) · address hygiene · on-chain fingerprint · own node or third-party server |
| Inheritance | Can someone who isn't you carry this forward if you die or lose capacity, without inventing a process from scratch? | Who knows it exists · instructions written for a non-expert · whom to call · incapacity covered · clear succession rules · tested with the heir |
| Governance | Who's accountable for the whole thing: who can change it, who runs it if something happens, and can it survive taxes, regulators and courts? | Who may change the setup · who runs a succession event · records of origin · review schedule · will or trust references |

### Rules for a question

Every proposed question had to:

- ask about a fact of the setup, not how safe someone feels;
- measure one factor;
- order its answers from worst to best;
- include "I don't know", scored 0;
- score its home domain from 0 to 5;
- name any answer that caps the domain score; and
- give its effects on other domains as −1, 0 or +1.

There was no overall score: each domain stayed a separate 0 to 5 result.

### The forms

Each domain's form asked for the factor, the question, the answer choices with their scores, whether an answer caps the domain (yes, no, or unsure), the cap's details, the cross-effects, a test on a fictional persona, and a safety confirmation. The forms are kept as they were on the day in the [repository at the workshop](https://github.com/GRIFORTIS/serecolipringo/tree/c94acd224614e1d6fb0555fa8f58538a60bf7a6d/.github/ISSUE_TEMPLATE).

### Critique format

```text
Clarity:
Answer ordering:
Missing answer:
Breaker or cap:
Cross-effects:
Suggested revision:
```

Critics looked for wording that needs expertise or invites a self-rating, two factors hidden in one question, answers that overlap or have no clear order, a fatal weakness that should cap the score, effects on other domains, and requests for real amounts, identities or locations.

### Definition of done

An accepted question would have had one clear factor, wording a non-expert can answer, ordered and scored answers including "I don't know" scored 0, an explicit cap or a statement that none is proposed, cross-effects for every affected domain, and a result for at least one fictional persona.

### Safety rule

Only fictional examples. Nobody published real seed words, passphrases, wallet addresses, balances, identities, storage locations, recovery instructions or details of their own setup.

## The drafts

| Issue | Domain | Draft question | Filed by | Covered in SPEC.md by |
| --- | --- | --- | --- | --- |
| [#10](https://github.com/GRIFORTIS/serecolipringo/issues/10) | Resilience | What material is used for storing the seed phrase? | [JesseMarkowitz](https://github.com/JesseMarkowitz) | B4, what a backup piece is on |
| [#11](https://github.com/GRIFORTIS/serecolipringo/issues/11) | Coercion | Does this protect against a raid from the state, or from being forced to other keys? | [Harryman](https://github.com/Harryman) | C2 coercion path; L4 jurisdiction |
| [#12](https://github.com/GRIFORTIS/serecolipringo/issues/12) | Inheritance | Does the successor have the knowledge to access the inheritance? | [osistrunk3](https://github.com/osistrunk3) | QI1 to QI3 |
| [#13](https://github.com/GRIFORTIS/serecolipringo/issues/13) | Inheritance | Is the will general enough not to make the bitcoin public? | [oksharp2](https://github.com/oksharp2) | QG5, where a will that mentions bitcoin costs Privacy |
| [#14](https://github.com/GRIFORTIS/serecolipringo/issues/14) | Liquidity | How much time would it take to pay a neighborhood shop? | [duderdice](https://github.com/duderdice) | C9 owner's times |
| [#15](https://github.com/GRIFORTIS/serecolipringo/issues/15) | Governance | How automatic is succession, and how simple is it to execute legally? | [Harryman](https://github.com/Harryman) | CP module (conditional paths); QI4; QG2 |
| [#16](https://github.com/GRIFORTIS/serecolipringo/issues/16) | Security | Is there any guarantee that the hardware and software are legit? | [octaviolucca](https://github.com/octaviolucca) | SG1 and SG2 |
| [#17](https://github.com/GRIFORTIS/serecolipringo/issues/17) | Security | How was the seed phrase originally generated? Filed on 31 October | [renatoslopes](https://github.com/renatoslopes) | K1, with its breaker |

Questions are shortened here; each issue holds the full draft as filed.

## What carried into SPEC.md

- **The seven domains,** in the same order, scored per pile with no total (Principle 7).
- **Facts, not feelings** (Principle 1).
- **Answers from "I don't know" up to the best,** with "I don't know" scored 0 and listed as something to find out (Principle 8).
- **Caps became breakers:** one answer or computed condition caps one or more domains, and the lowest cap wins.
- **Cross-effects became side effects:** each moves a domain by half a point, at most one point either way (scoring rule 4).
- **Fictional personas became the eight fictional test setups,** T1 to T8, which every implementation must reproduce.

What changed: people no longer answer every factor directly. They record plain facts about piles, keys, backup pieces, holders and places, and the engine computes the compound ones, such as how many agents could steal a pile or how many events it survives. Each pile's scores are also read against floors set by what the pile is for.

## Credits and license

Thanks to everyone who took part. Draft questions were filed by [JesseMarkowitz](https://github.com/JesseMarkowitz), [Harryman](https://github.com/Harryman), [osistrunk3](https://github.com/osistrunk3), [oksharp2](https://github.com/oksharp2), [duderdice](https://github.com/duderdice) and [octaviolucca](https://github.com/octaviolucca). Anyone else who took part and wants to be credited by name can open an issue.

As announced in the workshop description, what the room built is published under [CC BY 4.0](../LICENSE-SPEC.md). The draft issues are kept as filed, and the [repository as it stood at the workshop](https://github.com/GRIFORTIS/serecolipringo/tree/c94acd224614e1d6fb0555fa8f58538a60bf7a6d) is the snapshot to compare against.
