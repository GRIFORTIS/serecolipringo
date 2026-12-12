# Serecolipringo - Specification

[Jump to The spine](#the-spine) | [Jump to Scoring rules](#scoring-rules) | [Jump to Test setups](#test-setups)

> ## Status
>
> Serecolipringo is a draft. Its questions, scores and floors have not been independently reviewed. It scores the shape of a self-custody setup and is not financial, legal or tax advice. **Never enter a secret: use fictional labels only.** See the organization [SECURITY](https://github.com/GRIFORTIS/.github/blob/main/SECURITY.md) policy.

This document defines Serecolipringo v0.1.2. Serecolipringo turns plain facts about a self-custody setup into seven domain scores per pile, each judged against a floor set by the owner's needs, without ever asking for a secret. The same spine of questions serves a single key with one paper backup and a multi-party estate. Extra modules appear only when a setup has the features they cover.

## Scope

This spec covers:

- one owner's setup (a person, a family or an organization), with any number of piles, assessed alone or with a professional;
- the questions, and the inventory of labels and relationships they build;
- the measures computed from that inventory;
- scores, floors and breakers;
- outputs, privacy rules and saved files;
- the test setups every implementation must reproduce.

Out of scope: rating products, legal or tax advice, and storing any secret.

## Principles

1. **Facts, not feelings.** Every question asks about the setup, never about how safe someone feels.
2. **Properties, not mechanisms.** A question names the property it measures; mechanisms appear only as examples in answers. A stronger mechanism must never score worse because a question didn't foresee it.
3. **Authorization and backup are separate layers.** Who may spend (the spending rule) is asked apart from how each key survives (its backup).
4. **Simple facts in, compound facts computed.** People record things and how they relate. The engine computes quorums, exposures and couplings, so nobody does threshold arithmetic in their head.
5. **Polymorphic.** The spine applies to every setup. Modules open only when the recorded facts call for them.
6. **Labels, never secrets.** No words, passphrases, addresses, amounts, names or locations. Holders and places carry labels and relationships only.
7. **No total score.** Each domain of each pile is checked against its own floor.
8. **"I don't know" scores 0** and becomes a find-out task.
9. **Answers carry their own consequences.** One answer can cap several domains, and side effects attach to answers, not to questions.
10. **Every result explains itself** in a sentence that points back to the answers behind it.
11. **Fictional test setups guard the standard.** A rule change must keep their expected results, or change them on purpose and say so.

Plain facts go in; the engine computes the rest.

```mermaid
flowchart LR
  needs["Needs questions, not scored"] -->|"sets a floor per pile and domain"| floors["Floors, one per domain"]
  spine["Spine questions: piles, keys, pieces, holders, places"] --> inventory
  modules["Modules, open only when facts call for them"] --> inventory
  practice["Practice: habits, documents"] --> inventory
  inventory["Inventory: labels and relationships, never secrets"] --> engine["Engine: theft quorums, losses survived, coercion paths, exposure, timing"]
  engine --> scores["Domain scores per pile, capped by breakers, read against floors"]
  floors --> scores
  scores --> outputs["Outputs: shape, description, gaps, find-out list"]
  outputs --> blocks["Block menu: changes to answers within a budget"]
  blocks -->|"a block changes answers, then the engine re-scores"| inventory
  classDef main stroke-width:3px
  class engine main
```

Every question writes into the inventory, and the engine derives the rest. A block is just another change to the same answers, re-scored by the same rules.

## Vocabulary

Every assessment records the same kinds of things and how they relate; every question below fills one of them. A key can serve several piles, a holder can hold many pieces, and a piece belongs to one key or one pile.

| Term | What it is | What gets recorded |
| --- | --- | --- |
| Owner | The person, family or organization being assessed | Nothing secret. What only the owner knows (PINs, a passphrase in memory) counts as a place only the owner can reach |
| Pile | A pool of funds with one job. On screen, the tool calls it a wallet | Label, job, share of holdings, spending rule |
| Job | What a pile is for | Spending, reserve, savings, surrender (handed over under coercion), canary (a tripwire), operating, other |
| Spending rule | What must happen for funds to move, enforced by the network or by a provider | One key; multisig, m of n keys; paths with conditions; provider-controlled; Lightning channels |
| Key | One secret root, usually a BIP39 mnemonic, with or without a passphrase | Randomness source, exposure history, day-to-day home, passphrase, backup method, piles it serves |
| Signer | The device or method that signs with a key | Kind, vendor label, connection, firmware trust, how often it is used |
| Backup piece | Any item needed or useful for recovery | What it is, holder, place, medium, last check and its depth |
| Sharing ceremony | One split of a key into shares, its share set. A key can be split in several ceremonies; shares rebuild it only with shares of the same ceremony | Scheme, threshold k of n, nesting, MAT columns, and its Share Manifest documents: Manifest A and B, or Whole-Key (for example a DuraShare Manifest) |
| Holder | Anyone other than the owner who holds a piece or has a role | Kind, organization label, jurisdiction label, whether they know other holders, whether they inherit, release protocol, replacement |
| Place | A labelled location | Kind, owner's reach time, site and area labels with the area-wide disasters that could reach it, jurisdiction label, who else can enter |
| Artifact | A document that isn't key material | Wallet descriptor, Share Manifest, succession procedure, will or trust reference, origin records, setup rulebook |
| Flow | A regular movement of funds between piles | From, to, how often |
| Protocol | What a holder does before acting | Identity checks, waiting period, duress handling, audit schedule, succession steps |
| Monitor | Whoever watches a pile for unexpected movement | Who, with what material, what a movement triggers |

Two derived terms are used by the engine, never asked:

- **Agent:** anything that can act on pieces. A holder can collude or be compelled; a place can be entered or searched. The owner is an agent only in coercion measures.
- **Event:** anything that can destroy access. A place is lost, a holder is gone or refuses, a device fails, the owner forgets, a vendor or its software disappears.

Two artifacts recur throughout:

- **Wallet descriptor:** the public information, besides the keys, that finds and spends a multisig or conditional wallet, usually an output descriptor or a wallet policy.
- **Share Manifest:** the separate record from a sharing ceremony that each share can be checked against without rebuilding the key. DuraShare's Manifest is one. Schemes that only carry an identifier and a checksum inside each share, such as SLIP-39, SSKR and codex32, have none unless the owner makes one.

**The seven domains.** Each domain asks one question of a pile. Its score, from 0 to 5, is read against the floor the pile's job sets. The domains compete: a setup that maximizes one usually pays for it in another. [Scoring rules](#scoring-rules) lists every factor behind each score. The tool shows these questions and descriptions word for word.

| Domain | The question it asks | What it looks at |
| --- | --- | --- |
| Security | Can someone steal it? | How many independent people or places it takes to spend without the owner, how each key was made and kept, who sees a key when it is rebuilt, and whether a theft would be noticed and answered |
| Resilience | Can it be lost? | How many independent events it survives, such as a fire, a failed device, a holder gone or a forgotten passphrase; what the backups are made of and whether they were checked; whether recovery was rehearsed; and whether it depends on one vendor |
| Coercion | Can someone force the owner to hand it over? | How fast the owner alone could move it under threat, and what stands in the way: other people who must act, the checks and waiting periods they apply, and a duress procedure |
| Liquidity | Can the owner spend it when needed? | How long a routine spend takes and how many things it needs, how long it takes if the usual signer fails, and when the full routine was last used |
| Privacy | Who can find out about it? | Who can see its balance and history, who could know the owner holds bitcoin, where the coins came from, address reuse, coin control, and what a spend shows on-chain |
| Inheritance | Can successors reach it without the owner? | Whether successors can recover it without the owner and how long that takes, whether one of them knows it exists, the form of the succession procedure, whether it was rehearsed, and whether someone can act if the owner is alive but unable to |
| Governance | Will it still hold as people, places and laws change? | Written rules for changing the setup, a person named to run a succession, records of how the coins were acquired, regular reviews, wills that mention it, agreements with holders and how they are replaced, and how many jurisdictions could reach it |

**The setup board.** The tool draws the inventory as a board of cards and frames, and links and frames are answers: a backup linked to a key backs it up, a card inside a place frame is kept there, a person inside a place frame can get in (L5), and a place inside an area or site frame takes that area or site label. Moving a card changes the answer, and changing the answer moves the card. A few answers are read from the board instead of asked, and their rows below say so. A second signer linked to a key that already lives on one counts as a full copy on a device (B4 "only a device or an app").

## The spine

The spine is asked of every setup: a few questions per pile, key, backup piece, holder and place. A single key with one paper copy at home answers about 20 of them, sees no holder questions and opens no modules. Answers run from "I don't know" first up to the best one, and scored answers carry their score in brackets. Unscored answers build the inventory the engine computes from. The tables list questions by ID; [Asking order](#asking-order) gives the order the tool asks them in.

**Piles** (once per pile)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| P1 | What is this pile for? | Spending · reserve · savings · surrender · canary · operating · other | Floors; surrender and canary modules |
| P2 | Roughly what share of the owner's holdings is in it? | Under 1% · 1–10% · 10–50% · over 50% | Proportionality, stack view |
| P3 | What does it take to move funds from it? | I don't know · a provider controls it (exchange, custodian, eCash mint) · one key · multisig: m of n keys (enter m and n) · several paths with conditions · Lightning channels on a node | Custodial, multisig, conditional and Lightning modules |
| P4 | Which keys are in that rule? | Pick from the key list, or add a key | Quorums, keys shared between piles |

**Keys** (once per key)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| K1 | Where did this key's randomness come from? | I don't know (0) · someone else chose it, or it came pre-printed or pre-loaded (0, caps Security at 1) · a general-purpose phone or computer (2) · physical randomness such as dice or cards, processed offline, without a documented bias-removal step (3) · a dedicated signer's own generator (4) · physical randomness with a documented bias-removal step, such as oversampling and hashing or rejection sampling, and a checked result (5) | Security |
| K2 | Where has this key's secret ever been in readable or usable form? Pick all; the worst counts. | I don't know (0) · a cloud service, photo, message, email or synced password manager (0, caps Security at 1) · a networked phone or computer (1) · an encrypted backup made by a wallet app (2) · a dedicated offline device that was online before or still has radios (3) · an air-gapped system that keeps nothing and was never networked (4) · only a dedicated signer, paper, metal or hand calculation (5) | Security |
| K3 | What holds this key between signings? | A signer that stores it: a hardware wallet, or a smartcard that signs and never releases its key, such as a Satochip, used with a card reader or with a signer such as a SeedSigner · an app on a networked phone or computer · only its backup, loaded each time into a signer that keeps nothing: words, a SeedQR, or a smartcard that stores secrets, such as a Seedkeeper, read by a signer such as a SeedSigner, which is its own element and can load several keys · only its shares: it is rebuilt from them each time it signs · a provider's systems | Coercion and liquidity paths, rebuild exposure; signer module |
| K4 | Does it use a passphrase? A drawn passphrase copy answers yes | Yes · no | Passphrase module |
| K5 | How is it backed up? Asked only when nothing is drawn for the key | Not at all · a provider's recovery service. Otherwise read from the board: the full copies, smartcards that store secrets, such as Seedkeepers, and sharing ceremonies linked to the key | Backup pieces; threshold module |

A key in a provider's systems skips K1, K2, K4 and K5 and stays out of rule 2; the provider counts as an agent instead.

**Backup pieces** (once per piece; identical pieces can be entered together)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| B1 | What is it? | A full copy of a key · a share of a key · a passphrase copy · a wallet descriptor · a Share Manifest · succession instructions · a channel backup · account recovery codes · a PIN or password of a signer, another smartcard or an encrypted file, stored on a smartcard | Recovery paths |
| B2 | Who keeps it? | I don't know · the owner · a person or organization from the list | Quorums, attribution. An unknown keeper is the worst case in every measure |
| B3 | Where is it? | A place from the list · with its keeper: at their own premises, carried, or in memory | Quorums, loss tolerance |
| B4 | What is it on? | I don't know (0) · only a device or an app (1) · an encrypted digital file (2) · paper (2) · protected paper: sealed, laminated or in a fire-resistant box (3) · a smartcard that stores secrets behind a PIN, such as a Seedkeeper (3) · metal, stamped or engraved (5) | Resilience |
| B5 | How deeply was it last checked? | Never, or I don't know (0) · seen and readable (1) · checked for damage and copying errors, for example with checksums (3) · verified by rebuilding the key and matching a recorded fingerprint or address (4) · authenticated on its own against a separate record made at creation, such as a Share Manifest, without rebuilding anything (5; a share whose ceremony has no Share Manifest counts as 3) | Resilience |
| B6 | When was that check? | Never · longer ago than 2 years (caps B5 at 2) · within 2 years · within 12 months | Resilience |
| B7 | Who knows its PIN or password? Asked of every backup that needs one to read: once per smartcard, for everything stored on it, and for each encrypted file or backup kept only on a device or app | Pick all: I don't know · the owner · a person or organization from the list · anyone who has it, because the PIN or password is written with it · anyone who has it, because it has no PIN or password | C1, C2, C3, C8, C13: a locked backup counts as a way in only with someone who can unlock it, and its keeper sees the wallet through it only then. A PIN stored on a smartcard is known to whoever can open that card |
| B8 | Which Manifest document is this? Asked of each Share Manifest | I don't know, counted as Whole-Key · a Manifest without MAT keys, audit hashes and notes only · a Whole-Key Manifest · Manifest A · Manifest B, the two halves of a Split-Key Manifest | TH3, read from the board once a Share Manifest is drawn |

A smartcard that stores secrets is one item: its keeper, place and PIN knowers (B2, B3, B7) are answered once for the card, and each secret on it keeps its own check (B5, B6).

**Holders** (once per person or organization on the list, other than the owner; one who keeps nothing and holds no role answers only H1 and H4)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| H1 | What kind of holder is this? | Family · friend · professional (lawyer, sharekeeper, facilitator) · company · a group holding a nested share set | Professional module |
| H2 | Organization and jurisdiction | Free labels, such as "Firm 1" and "Country A" | Independence by organization and by jurisdiction |
| H3 | Do they know who the other holders are? | All · some · none | How easily holders can collude or coordinate |
| H4 | Would they inherit or benefit from the estate? | Yes · no | Succession paths, conflicts of interest |
| H5 | What do they do before releasing a piece or signing? | Nothing defined · informal checks · a written protocol | Coercion; professional module |
| H6 | If they died or quit, what happens? | Nothing defined (0) · someone is named, but replacing them needs the key rebuilt (3) · a replacement procedure exists (5) | Resilience, Governance |
| H7 | Their own premises, where they keep what they hold: which area, and which area-wide disasters could reach it? Asked when they keep something there | Area label · disasters, pick all, as in L3 | Area-wide events, as in L3 |

**Places** (once per place)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| L1 | What kind of place is it? | A home · other property · bank or vault box · office · other. Kinds are physical only: who lives there or can get in is L5 | Theft and loss events |
| L2 | How fast can the owner get there? | Minutes · hours · a day or more · cannot | Coercion and liquidity timing |
| L3 | What could take it together with other places? | Site label: the building or site it shares with other places, blank if it stands alone · area label: the town, city or region one disaster could hit at once · area-wide disasters that could reach it, pick all: I don't know, flood, storm or hurricane, earthquake, wildfire, landslide, conflict or unrest, none of these | Events: one fire or collapse takes a whole site; one area-wide disaster takes every place, and every holder's premises (H7), in its area that it could reach. I don't know counts as exposed to every disaster |
| L4 | Jurisdiction | Free label | Legal compulsion |
| L5 | Who else can get in? | Pick all: a person or organization from the list · household members not on the list · staff or a company · no one else | Theft agents: a listed person who can get in is one agent with the place, and an heir (H4) who can get in lets successors reach it within days. Unlisted household members and staff are recorded, not scored |

**Flows and monitoring** (once per setup)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| F1 | Do funds move regularly between piles? | For each flow: from, to, how often | Reported, not scored: the flow links the two piles on-chain |
| M1 | Who watches each pile for unexpected movement, and with what? | Pick all: the owner · any person or organization from the list · an automated alert service · no one. Every watcher can see the pile | Detection, Privacy; on a canary, SC2 |

## Modules

Nine modules open only when the inventory calls for them, so a setup never sees questions about features it doesn't have. A module asks once per key, pile or holder that triggered it.

| Module | Opens when | Mainly feeds |
| --- | --- | --- |
| SG Signer | A key lives on a signer or in an app (K3) | Security |
| PP Passphrase | A key uses a passphrase (K4) | Resilience, Inheritance |
| TH Threshold backup | A key is backed up as shares (K5) | Resilience, Security, Governance |
| MS Multisig | A pile needs m of n keys (P3) | Resilience, Security, Privacy |
| CP Conditional paths | A pile has paths with conditions (P3) | Inheritance, Security, Governance |
| PH Professional holders | A holder is a professional or company, or follows a written protocol (H1, H5) | Coercion, Governance |
| LN Lightning | A pile is Lightning channels (P3) | Resilience, Security, Inheritance |
| CU Provider-controlled | A provider controls a pile (P3) | Resilience, Liquidity, Inheritance |
| SC Surrender and canary | A pile's job is surrender or canary (P1) | Coercion, Security |

**SG Signer** (per signer; a signer that keeps nothing answers SG1 to SG4 once for every key it loads, and how often each key is used, SG5, is asked on the key)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| SG1 | Was it bought from its maker or an authorized seller, and checked as genuine on arrival? | I don't know (0) · no (0) · bought right but not checked (3) · bought right and checked (5) | Security |
| SG2 | Could its software reveal the key, or could the vendor change that software without the owner's review? | I don't know (0) · yes (2) · only with the owner's explicit approval on the device (3) · no: firmware the owner can verify, or a signer that keeps nothing (5) | Security |
| SG3 | Does it show the full address and amount on its own screen before signing? | No (0) · partly (2) · yes (5) | Security |
| SG4 | How does it talk to other devices? | Wi-Fi, or it runs inside a networked device (1) · Bluetooth or NFC (3) · cable (3) · QR codes or memory cards only (5) | Security |
| SG5 | How often is it used? | Weekly or more · monthly · yearly or less | How exposed each key is, keys shared between piles |
| SG6 | Who knows its PIN or password? Asked of signers that store their key | Pick all: I don't know · the owner · a person or organization from the list · anyone who has it, because the PIN is written with it · anyone who has it, because it has no PIN or password | C1, C2, C3, C13: a signer counts as a way in only with someone who can unlock it |
| SG7 | Does it store the wallet descriptor of a wallet this key signs for, in a form that can be read back? Asked of signers in multisig and conditional wallets | Pick all: I don't know · each such wallet · no. A signer that only registers the wallet, without letting the descriptor be read back, answers no | C1, C2, C3, C13: a copy of the descriptor whenever the signer can be reached and unlocked; "I don't know" counts as stored for theft and coercion, and as not stored for loss, succession and spending. C8: a holder who keeps it and can unlock it sees the wallet |

**PP Passphrase** (per key with a passphrase)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| PP1 | Where does a copy of the passphrase exist? | I don't know (0) · only in memory (0, caps Resilience at 1 and Inheritance at 0) · written with the key's backup pieces (2, Security −1) · on the key's smartcards, behind their PIN (2) · written and kept apart from them (5) · split under its own threshold (5) | Resilience |
| PP2 | Could a successor find or rebuild it without the owner? | No (0) · only with a named holder's help (3) · yes, the succession procedure leads to it (5) | Inheritance |
| PP3 | Is there a record that confirms the right passphrase after recovery, such as a recorded address? | No (0) · yes (5) | Resilience |

**TH Threshold backup** (per sharing ceremony: a key can be split in several, and its shares rebuild it only with shares of the same ceremony)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| SP1 | How many of its shares rebuild the key? | k of n: first how many shares are needed, then how many were made. On the board, n is the number of shares drawn | Quorums, loss tolerance |
| TH1 | Which scheme? | DuraShare · SLIP-39 · SSKR · codex32 · SeedXOR · other | The engine reads the scheme's properties |
| TH2 | How can the key be rebuilt from its shares? Asked of DuraShare, SSKR and other schemes; codex32 and SeedXOR count as by hand (5), SLIP-39 as several makers (4) | I don't know (0) · only with one vendor's software (1) · with programs from several independent makers (4) · also by hand, with pen and paper (5) | Resilience |
| TH3 | Is there a Share Manifest from the sharing ceremony, a separate record that each share can be checked against, and where is it? Asked only while none is drawn; once one is, TH3 is read from where its copies are | None (0) · kept with a share (2) · kept apart from every share (4) · split into Manifest A and Manifest B, kept apart, so no one holds the complete MAT keys (5). Read from the board, where the complete MAT keys are a Whole-Key copy, or A and B held by one person or in one place: complete keys reachable together with a share (2) · complete keys never beside a share (4) · no one holds both halves (5). With audit hashes only: each share has a copy out of its own holders' reach (4), else 2 | Resilience |
| TH4 | Where was the sharing ceremony run? | The K2 ladder | Security |
| TH5 | When the key must be rebuilt (a spend, a failed check, a succession), who does it? | Not defined · the owner · the quorum's holders, who sign and never hand the key over · a facilitator | Rebuild exposure (C5), which takes the rebuild to run on the kind of device the ceremony ran on (TH4) |
| TH6 | What happens when a share fails its check or a holder is gone? | Nothing defined (0) · rebuild and re-share (3) · rebuild, then re-share, or move the funds when compromise can't be ruled out (5) | Governance |
| TH7 | How many MAT columns do its shares carry? Asked of DuraShare ceremonies | I don't know · none · one · two | Recorded, not scored |

FROST, which is threshold signing rather than a backup, is not modeled.

**MS Multisig** (per m-of-n pile; record every copy of the wallet descriptor as a backup piece, and on each signer whether it stores one (SG7))

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| MS1 | Is the spending rule a standard template, or custom? | I don't know, counted as custom · standard (sorted multisig on a standard derivation path) · custom or miniscript | Whether the wallet can be rebuilt from keys alone |
| MS2 | Are the keys on signers from different vendors? | One vendor (2) · at least two vendors (5) | Security, Resilience |
| MS3 | What does a spend reveal on-chain? | I don't know (0) · a visible multisig script (3) · a single-key-looking spend, such as a Taproot key path (5) | Privacy |
| MS4 | Who builds the transaction and gathers signatures? | The owner · a holder · a provider | Liquidity paths |

**CP Conditional paths** (per pile with conditions)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| CP1 | For each path: which keys can spend, after what condition? | Keys from the list; none, a date, or a period without movement | Quorums over time, Inheritance |
| CP2 | Must the main path refresh the coins before another path opens? | No · yes, every N months (enter N), scheduled and never missed · yes, but not scheduled, or missed at least once | Upkeep; decides which state is scored (scoring rule 6) |
| CP3 | Who holds the keys of each path? | Read from the board: whoever keeps each key that CP1 names for the path | Quorums, attribution |

**PH Professional holders** (per professional or company holder)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| PH1 | Is there a written agreement covering scope, confidentiality, fees, termination and their own succession? | No (0) · partly (3) · yes (5) | Governance |
| PH2 | What do they verify before releasing a piece or signing? | Nothing (0) · the requester's identity (2) · identity and a waiting period (4) · identity, a waiting period and confirmation from named family or another holder (5) | Coercion |
| PH3 | How long is the waiting period? | Hours (enter) | Social time-lock in coercion and liquidity timing |
| PH4 | Can they refuse, delay or raise an alarm when they suspect duress? | No (0) · informally (3) · yes, by a written duress procedure (5) | Coercion |
| PH5 | Could an authority in their jurisdiction compel them to hand over what they hold? | I don't know · yes · only through due process | Jurisdiction concentration (C12) |

**LN Lightning** (per node)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| LN1 | Can the node's seed be backed up and restored with the same tools as the owner's other keys? | I don't know (0) · no, it has its own format (3) · yes (5) | Resilience |
| LN2 | How is channel state backed up? | Not at all (0) · a channel backup file copied by hand (2) · a channel backup file copied automatically to another place on every change (4) · live replication of the full database to another place (5) | Resilience |
| LN3 | Does a watchtower guard the channels while the node is offline? | No (0) · a third party's (3) · the owner's own, on separate infrastructure (5) | Security |
| LN4 | Can the node's admin interfaces be reached from the internet? | Yes, directly (0) · through Tor or a VPN only (3) · only from the local network (5) | Security |
| LN5 | Has a restore been rehearsed on a test network? | Never (0) · yes (5) | Resilience |
| LN6 | Does the succession procedure say how to close channels and sweep the funds? | No (0) · yes (5) | Inheritance |

A restored old copy of a node's database can forfeit its channels, so snapshots never count as a channel backup in LN2.

**CU Provider-controlled** (per provider pile)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| CU1 | How many providers hold this pile's funds? | One (2) · several, split between them (4) | Security |
| CU2 | What does account recovery depend on? | I don't know (0) · an email or phone number only (1) · plus a second factor (3) · plus recovery codes recorded as backup pieces (5) | Resilience |
| CU3 | Has moving the funds to self-custody been practised? | Never (0) · yes (5) | Liquidity |
| CU4 | Can successors claim the account, and do they know how? | No (0) · the provider has a process, unknown to successors (2) · yes, and it is in the succession procedure (5) | Inheritance |

**SC Surrender and canary** (per pile with that job)

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| SC1 | Surrender: would it look like everything to someone who knows the owner holds bitcoin? | No (0) · maybe (3) · yes (5) | Coercion |
| SC2 | Canary: can the owner deny knowing it? Read from M1, never asked | No one watches it (0) · the owner is among its watchers, or an alert service is the only one (3) · people or organizations other than the owner watch it, and the owner does not (5) | Security (detection) |
| SC3 | Canary: what happens when it moves? | Nothing defined (0) · investigate (2) · rotate the affected key with the remaining quorum, by a written procedure (5) | Security (response) |

What surrendering a pile hands over is computed, not asked (C7).

## Computed measures

The engine derives 14 measures from the inventory; none of them is ever asked. Each one is reported as a plain sentence and feeds the domain scores.

**How the engine reasons**

1. Each key has ways in: its signer plus what unlocks it, any full copy, or any k shares of one of its sharing ceremonies, each plus the passphrase when there is one. A signer that stores its key (SG6) and a backup that needs a PIN or password (B7: a smartcard, an encrypted file, or a backup kept only on a device) count only with someone who can unlock them, and "I don't know" who can counts as the worst case; a PIN stored on a smartcard is known to whoever can open that card, and everything stored on one smartcard is lost together when that card fails. Share Manifests are never a way in: recovery never needs one. A conditional path adds ways in that open after its condition.
2. Each piece sits with agents: the holder who has it and the place where it is kept. A piece kept at its keeper's own premises sits with that keeper alone. Places on one site count as one event, and so does an area-wide disaster for every place and holder's premises in its area that it could reach. Holders in one organization, or under one jurisdiction, merge when independence is counted that way. People who live together always count as one agent.
3. The owner's memory (PINs, a passphrase) is a place only the owner reaches. It counts only in the coercion and loss measures. The owner knows a passphrase when they use its key day to day; otherwise it comes from its written copies.
4. A pile needs k of its keys. A multisig or conditional pile also needs its wallet descriptor: a copy drawn as a backup, or a signer that stores it (SG7) and can be reached and unlocked; without one, a standard template can be rebuilt only from every key. The engine tries sets of agents from smallest to largest and keeps the minimal sets that satisfy the rule. Setups have tens of agents at most, so trying every set is cheap.
5. The same search over events gives loss tolerance, and over agents plus a coerced owner gives coercion paths. A pile with conditional paths is measured now and again after each condition opens.
6. Holders act within hours unless they record a waiting period (PH3). Successors reach holders, homes and the places an heir can get into within days, other places only after a court process (months), and conditional paths after months. The owner's routine leaves out signers used yearly or less whenever the others are enough to spend.

**The measures**

| ID | Measure | Definition | Reported as, for example | Feeds |
| --- | --- | --- | --- | --- |
| C1 | Theft quorum without the owner | Smallest number of independent agents whose pieces satisfy the rule, owner excluded. Counted three ways: by person or place, by organization, by jurisdiction | "Without the owner, the smallest group that could spend this pile is 3 people in 2 organizations" | Security |
| C2 | Coercion path | Whether the owner alone can satisfy the rule and how fast (the slowest place needed). If not, who else must act, and what verification and waiting period they apply | "The owner needs 3 sharekeepers, who wait 72 hours and verify the owner's family" | Coercion |
| C3 | Loss tolerance | Smallest number of independent events that leaves no way to satisfy the rule | "One fire at home ends this pile" or "It survives any 4 events" | Resilience |
| C4 | Attribution set | The minimal groups that could have moved funds without the owner, how many there are, and whether any is a single agent | "Only one group could have done it: two sharekeepers together" | Reported, not scored |
| C5 | Rebuild exposure | For keys rebuilt to sign or to inherit: who sees the rebuilt key (TH5), on what kind of device (taken from TH4, where the ceremony ran), and whether anyone then holds enough to spend a pile alone | "Whoever rebuilds key B for a vault spend briefly holds both keys" | Security, Coercion |
| C6 | Shared keys | Keys used in more than one pile, how often each is used, and the pile where it is most exposed | "Key A signs weekly in the reserve and is one of the vault's two keys; key B sets the vault's bar, so only the reserve pays" | Security |
| C7 | Surrender cost | For each surrender pile: what an attacker gains, and what still protects every other pile | "Handing over the reserve gives away key A; the vault then rests on key B's quorum until re-keyed" | Coercion |
| C8 | Visibility set | Everyone who can see a pile's balance or history: servers queried, holders of wallet descriptors or watch-only material, providers, identity-linked sources | "The owner's node, the owner's lawyer (wallet descriptor), the exchange that sold the coins" | Privacy |
| C9 | Time profiles | The owner's time to spend by routine, and if the usual signer fails; successors' time to first funds and to the whole pile; time to rotate keys after a detected compromise | "Successors reach first funds in days and the vault in weeks" | Liquidity, Inheritance |
| C10 | Proportionality | A pile's share of holdings set against its theft quorum and attribution set | "A one-person quorum guards a pile under 1% of holdings" | Report and floors |
| C11 | Vendor dependence | Pieces usable only with one vendor's software or service | "Recovering the hot wallet depends on one app" | Resilience |
| C12 | Jurisdiction concentration | Smallest number of jurisdictions whose authorities could compel enough holders, or search enough places, to satisfy a rule | "One country's courts could reach key A; key B needs three" | Governance |
| C13 | Succession path | Whether successors and named holders can satisfy the rule without the owner, and what they need to do it | "The owner's lawyer and any 3 of 8 sharekeepers can recover the vault without the owner" | Inheritance |
| C14 | Detection and response | Whether an unexpected spend would be noticed, by whom and how fast, and whether a response is defined | "A canary spend alerts the owner's delegate; rotating key B needs the remaining sharekeepers" | Security |

## Practice and needs questions

Practice questions cover what the inventory can't show: habits, documents, rehearsals and records. Needs questions are never scored; they set each pile's floors and the complexity budget. Both are asked per pile unless marked "once".

**Practice questions**

| ID | Question | Answers | Feeds |
| --- | --- | --- | --- |
| QC1 | Once: could anyone outside the owner's closest people know the owner holds bitcoin? Count successors, whoever runs the succession, and advisers the owner has told. | I don't know (0) · yes, it's publicly known (0, caps Privacy at 2, Coercion −1) · a few people beyond them, such as a lawyer or adviser (3) · only the closest people, if anyone (5) | Privacy |
| QC2 | Is a duress procedure agreed with everyone who would have to act? | Nothing agreed, or no one else acts (0) · agreed informally (3) · written, with holders who can refuse or delay (5) | Coercion |
| QL1 | When did the owner last send from this pile using its full routine? | Never (0) · more than a year ago (2) · within a year (4) · within 3 months (5) | Liquidity |
| QR1 | Has the recovery procedure been rehearsed with test material, never the real keys? | Never (0) · more than 2 years ago (2) · within 2 years (4) · within 12 months (5) | Resilience |
| QP1 | Where did the coins come from, and are identity-linked coins kept apart? | I don't know (0) · all from accounts in the owner's name (1) · mixed and spent together (1) · mixed but never spent together (3) · none from accounts in the owner's name (5, Governance −1) | Privacy |
| QP2 | Does the owner reuse receiving addresses? | Regularly (1) · sometimes (3) · never (5) | Privacy |
| QP3 | Whose server does the wallet ask about this pile? | I don't know (0) · the wallet company's or a public server (2) · a server run by someone the owner knows (4) · the owner's own node (5) | Privacy (C8) |
| QP4 | Does the owner choose which coins a payment spends, and label them? | No (1) · yes (5, Governance +1) | Privacy |
| QI1 | Does at least one successor know this pile exists? | No one (0, caps Inheritance at 0) · yes, but not where to start (3) · yes, and where the succession procedure is (5) | Inheritance |
| QI2 | What form does the succession procedure take? | None (0) · notes that assume expertise (2) · a plain guide a non-expert can follow (5, Privacy −1) · instructions under the same threshold protection as the keys (5) · a written protocol run by named professional holders (5) | Inheritance |
| QI3 | Has a successor or holder rehearsed it with test material? | Never (0) · more than 2 years ago (3) · within 2 years (5) | Inheritance |
| QI4 | If the owner were alive but unable to act, could someone they chose use or protect this pile? | No (0) · in practice, without legal authority (3) · in practice and with legal authority, such as a power of attorney covering digital assets (5, Governance +1) | Inheritance |
| QG1 | Is it written who may change this pile's setup, and how? | No: whoever holds the pieces can (1) · agreed verbally (3) · written, and one person can change it alone (4) · written, and changes need more than one person (5, Coercion +1, Liquidity −1) | Governance |
| QG2 | Once: is someone named to run a succession, and do they know bitcoin is part of it? | No one (0) · named but unaware (3) · named and aware (5, Inheritance +1) | Governance |
| QG3 | Does the owner have records of how and when the coins in this pile were acquired? | No (0) · partial (3) · complete and stored safely (5, Privacy −1) | Governance |
| QG4 | Once: when was the whole setup last reviewed? | Never (0) · more than 2 years ago (2) · within 2 years (4) · within a year, with the next review dated (5) | Governance |
| QG5 | Once: do the owner's will, trust or similar documents mention the bitcoin? | No will or trust (0) · they exist but don't mention it (2) · yes, and they contain secrets (3, Security −1, Privacy −1) · yes, without secrets (4, Inheritance +1, Privacy −1) · yes, pointing to the succession procedure, without secrets (5, Inheritance +1, Privacy −1) | Governance |

QI2 scores three different forms equally: a plain guide, secret-shared instructions and a professional protocol all let successors act. They differ only in their side effects.

**Needs questions**

| ID | Question | Answers |
| --- | --- | --- |
| N1 | If this pile were lost completely, how bad would it be? | An annoyance · a real setback · life-changing |
| N2 | Once: who would depend on this money if something happened to the owner? | No one · people comfortable with technology · people who aren't |
| N3 | Once: how quickly might the owner need a large amount? | Rarely, never urgently · sometimes within days · sometimes within hours |
| N4 | Once: is physical pressure a realistic threat for the owner? | Not really · yes |
| N5 | Once: is being identified as a holder risky where the owner lives or travels? | No · somewhat · yes |
| N6 | Once: how much upkeep will the owner take on? Not asked until the block catalogue exists | A few hours a year · a few hours a quarter · regular monthly work |
| N7 | Once: over what horizon must this setup work without a redesign? | Years · decades |

**Floors.** Each pile starts from its job's base floors, then the needs answers adjust them. A pile whose job is "other" starts from the Reserve floors.

| Job | Security | Resilience | Coercion | Liquidity | Privacy | Inheritance | Governance |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spending | 2 | 2 | 0 | 4 | 1 | 0 | 0 |
| Surrender | 2 | 2 | 0 | 4 | 1 | 1 | 0 |
| Canary | 2 | 1 | 0 | 0 | 2 | 0 | 1 |
| Reserve | 3 | 3 | 1 | 3 | 2 | 2 | 2 |
| Operating | 3 | 3 | 2 | 4 | 2 | 2 | 4 |
| Savings | 4 | 4 | 3 | 1 | 3 | 3 | 3 |

| Needs answer | Floor change |
| --- | --- |
| N1 an annoyance | Security, Resilience, Inheritance and Governance −1 |
| N1 life-changing | Resilience +1 |
| N2 no one | Inheritance and Governance −1 |
| N2 people who aren't technical | Inheritance and Governance +1 |
| N3 within days | Reserve: Liquidity +1 |
| N3 within hours | Reserve and savings: Liquidity +1 |
| N4 yes, or QC1 publicly known | Coercion +1 on every pile; Privacy +1 except on spending piles |
| N5 somewhat, or yes | Privacy +1, or +2 |
| N7 decades | Savings: Resilience +1 |

Floors stay between 0 and 4; no floor is ever 5, because no setup maximizes everything. The one exception is a spending pile's Liquidity, which can reach 5. The owner can override any floor, and the report marks every override.

**Complexity budget.** Once the block catalogue exists, N6 sets it at 8, 12 or 16 points; until then N6 is not asked and no budget applies. Every change the block menu proposes costs points, so a plan the owner can't keep up fails Liquidity and Inheritance in practice.

## Asking order

The tool asks each element's questions by subject, in this order, and skips any that don't apply. Each follow-up comes right after the question that opens it, such as N1 after P2 and the signer questions after K3. A pile's practice questions run from the coins and their use, through theft, coercion and loss, to succession and changes to the setup. SC2 is read from M1, so it is never asked.

| Element | Order |
| --- | --- |
| Pile | P1, P2, N1, P3, P4, CP1, CP2, MS1, MS2, MS3, MS4, LN1, LN2, LN5, LN3, LN4, LN6, CU1, CU2, CU3, CU4, SC1, QP1, QG3, QP4, QL1, QP2, QP3, M1, SC3, QC2, QR1, QI1, QI2, QI3, QI4, QG1 |
| Key | K1, K2, K3, SG1, SG2, SG3, SG4, SG5, SG6, SG7, K4, PP1, PP2, PP3, K5 |
| Sharing ceremony | SP1, TH1, TH4, TH2, TH5, TH3, TH7, TH6 |
| Backup piece | B1, B8, B2, B3, B4, B7, B5, B6 |
| Holder | H1, H2, H7, H3, H4, H6, H5, PH2, PH3, PH4, PH5, PH1 |
| Place | L1, L2, L5, L3, L4 |
| Owner, asked once | QC1, QG2, QG5, QG4, N2, N3, N4, N5, N7 |

## Scoring rules

Each domain of each pile is the weighted average of its factors, shifted by side effects, then capped by any breaker. Computed measures are factors like any answer, so the engine and the questions speak one grammar. Every score shown, in the tool and in this document, is rounded to the nearest half point; the math behind it uses exact values.

```math
\text{score}_d = \min\Big(\text{cap}_d,\ \max\big(0,\ \min\big(5,\ \bar f_d + \operatorname{clip}(0.5 \textstyle\sum s_d,\ -1,\ 1)\big)\big)\Big)
```

Here f̄ is the weighted mean of the pile's factors in domain d, s is the side effects pointing at d, and cap is the lowest breaker on d (5 when none).

1. **Factors.** Every scored answer that applies to the pile, its keys, its pieces and its holders, plus every computed factor below. Once-asked answers count in every pile. Unanswered counts as 0. The four headline measures, C1, C2, C3 and C13, count twice in their domain's average; every other factor counts once.
2. **Keys.** A key's security is the lowest of K1, K2 and its signer score (the mean of SG1 to SG4, or TH4 for a key that lives nowhere). An m-of-n rule scores as its m-th weakest key, because an attacker needs m keys and picks the weakest ones.
3. **Recovery path.** Medium and check factors use the pieces the owner would recover from if every signer failed: for each key, the way in with the fewest pieces, then the best checked.
4. **Side effects.** Answers that name one shift the domain by half a point each, limited to one point either way.
5. **Breakers.** One answer or condition can cap several domains. The lowest cap wins.
6. **Time.** A pile with conditional paths is scored as maintained, and the state after a path opens is shown as a warning. If the refresh isn't scheduled, or has ever been missed, it is scored at its weakest state. A path with no refresh (CP2 "no") is scored as maintained too.
7. **Budget.** Once the block catalogue exists, a block plan that goes over the complexity budget costs every pile 1 point of Liquidity and Inheritance.
8. **Display.** Every score shown is rounded to the nearest half point, the domain scores and the factor values in their breakdown alike: .8 to .2 shows as .0, and .3 to .7 as .5 (x.25 and x.75 round up). Only the number shown is rounded; factors, side effects and breakers use exact values. A floor is met when the shown score reaches it, so from a quarter point below, and bands use the shown score too. A 5.0 can hide a small gap; the breakdown lists every factor below 5. There is no total, and the stack view overlays the piles without averaging them.

**Computed factors**

| Measure | Domain | How it scores |
| --- | --- | --- |
| C1 theft quorum, by organization | Security | 1 agent: 1, breaker capping at 2 · 2: 3 · 3: 4 · 4 or more, or none without the owner: 5 |
| Key security | Security | Rule 2 above |
| C5 rebuild exposure | Security | No rebuild needed, or holders rebuild offline and nobody ever holds a whole rule: 5 · rebuilt offline by someone who then holds a whole rule: 3 · rebuilt on a networked device: 1 · who rebuilds not defined (TH5): 1 for a key rebuilt each time it signs, else 3. If that someone is the owner, also Coercion −1 |
| C6 shared keys | Security | A key used weekly or more that also serves another pile gives Security −1 to each pile it serves where it could lower the key-security bar (rule 2). A key weaker than the m-th weakest is already assumed lost, so its weekly use costs that pile nothing |
| C14 detection and response | Security | Not watched: 1 · watched, no response defined: 3 · watched, with a response the remaining holders can carry out: 5. Watched means at least one watcher (M1): the owner, anyone on the list or an alert service; or a theft that would be noticed, because every theft must take a key that can only be taken, never copied, and also needs another key or a waiting period. Such a key is stored only on a signer whose software cannot reveal it (SG2 no, or only with the owner's approval), with no readable backup |
| C3 loss tolerance | Resilience | 1 event: 1, breaker capping at 2 · 2: 3 · 3: 4 · 4 or more: 5 |
| Recovery path pieces | Resilience | Mean of B4, and mean of B5 capped by B6, over the recovery path. If none of them was ever checked, Resilience is capped at 3 |
| C11 vendor dependence | Resilience | A piece usable only through one vendor: 1 · a standard with several implementations: 4 · also recoverable by hand: 5. A backup held only on smartcards counts as one vendor's. TH2, LN1 and CU2 feed it |
| C2 coercion path | Coercion | Owner alone within minutes: 0, breaker capping at 2 · within hours: 2 · after a day or more: 3 · otherwise one point per property of what stands in the way: it needs a person or a rule other than the owner; coercing one person can't bypass it; it can detect duress and refuse; it outlasts what a captor can hold, taken as 48 hours. Four properties: 5 · three: 4 · two: 3 · one: 2. For example, a social time-lock that verifies and can refuse: 5 · a network-enforced delay: 4 |
| C7 post-surrender quorum | Coercion | For a pile sharing a key with a surrender pile: C1 recomputed with the surrendered keys already taken, scored like C1 |
| C9 owner's times | Liquidity | Routine time: under an hour 5 · hours 3 · days 1 · weeks 0. Things in the routine path: 1: 5 · 2 or 3: 3 · 4 or more: 1. With the usual signer failed: within a day 5 · within a week 3 · longer 1 |
| C8 visibility set | Privacy | Only the owner's own node: 5 · plus professionals bound to confidentiality: 4 · plus people without that duty: 3 · a public or wallet-company server: 2 · a provider that knows the owner: 1. QP3 feeds it, and so does M1: everyone who watches the pile sees it, and an alert service counts as a server; a holder who keeps a signer that stores the descriptor (SG7), and can unlock it, sees it too. Wallet hints and a Recovery Verification Address on shares or Share Manifests don't count, as long as the address never receives funds |
| C13 succession path | Inheritance | None without the owner: 0, breaker capping at 0 · only after a court process: 3 · through named holders and successors: 5 |
| C9 successors' times | Inheritance | First funds: days 5 · weeks 3 · months 2 · never 0. Whole pile: weeks 5 · months 3 · longer 1 |
| C12 jurisdiction concentration | Governance | 1 jurisdiction: 2 · 2: 4 · 3 or more: 5 |
| H6 holder replacement | Governance | Mean over holders: nothing defined 0 · named, but replacing needs a rebuild 3 · a procedure exists 5 |

A network-enforced delay scores 4 only when it outlasts what a captor can hold, otherwise 3. C4 attribution and C10 proportionality are reported, not scored.

**Factors per domain**

| Domain | Factors |
| --- | --- |
| Security | C1, key security, C5, C6, C14, MS2; LN3, LN4 and CU1 where opened; SC2 and SC3 for canaries |
| Resilience | C3, recovery path pieces, C11, TH3, PP1, PP3, QR1; LN2, LN5 where opened |
| Coercion | C2, C7; QC2, PH2 and PH4 only when C2 needs others to act; SC1 for surrender piles |
| Liquidity | C9 owner's times, QL1; CU3 where opened |
| Privacy | C8, QC1, QP1, QP2, QP4, MS3 |
| Inheritance | C13, C9 successors' times, QI1 to QI4, PP2; LN6, CU4 where opened |
| Governance | QG1 to QG5, C12, TH6, PH1, H6 |

**Breakers**

| Condition | Caps |
| --- | --- |
| K1: someone else chose the randomness | Security at 1 |
| K2: the secret was ever in a cloud, photo, message, email or synced password manager | Security at 1 |
| C1: one agent can spend without the owner | Security at 2 |
| C2: the owner alone can spend within minutes | Coercion at 2 |
| C3: one event ends the pile | Resilience at 2 |
| Nothing on the recovery path was ever checked | Resilience at 3 |
| PP1: the passphrase exists only in memory | Resilience at 1, Inheritance at 0 |
| C13 or QI1: no succession path without the owner, or no successor knows | Inheritance at 0 |
| QC1: publicly known as a holder | Privacy at 2 |

## Outputs and privacy

The assessment produces five outputs. Only a labelled report of the shape ever leaves the owner's device, and only when the owner chooses.

1. **Shape per pile.** Seven scores on a radar with the floors marked, plus a stack view that overlays the piles without averaging them.
2. **Generated description.** One sentence per notable answer and per computed measure, and "Not known: …" for each unknown. For a fictional pile: "Savings. 2 of 3 keys must sign. Without the owner, any 2 of these 3 places could spend it. One fire at home ends it. The owner alone could move it within hours. No successor knows it exists."
3. **Gaps and breakers.** Every domain below its floor, the breakers holding it there, and what would clear each one.
4. **Find-out list.** Every "I don't know", scored 0 until it is answered. Finding out is often the cheapest improvement.
5. **Block menu.** Each block is a change to the inventory or to answers. The engine re-scores the same rules, and the block's cost comes out of the complexity budget. The block catalogue is the next spec.

**Quick first pass.** About 18 answers (the piles, keys, pieces, places, reach times and every question with a breaker answer) show the breakers and headline facts first, such as "one place can spend this" or "one fire ends it". The shape shows from the first answer, but every question not yet answered counts as 0, so it is marked provisional until all are in.

**Privacy rules**

- The inventory holds no secrets, names, addresses, amounts or real locations: only labels and relationships, such as "Place B", "Sharekeeper 3" and "Country A". Labels should not be guessable, so "Mom's house" is out.
- Everything runs on the owner's device. The tool is one HTML file whose content security policy blocks every network connection, so it loads nothing from outside and sends nothing anywhere.
- The inventory is itself sensitive, because it maps who holds what and where. Treat it like a DuraShare Manifest: keep it apart from the pieces it describes.
- **Assisted mode.** The owner exports a shape report: scores, floors, breakers, computed facts and unknowns, all worded with labels. The full inventory stays with the owner, who can export it encrypted for their own backup. A facilitator who coordinates succession may hold a sealed copy that opens only with a second part held elsewhere, the way DuraShare lets a facilitator hold one half of a split Manifest but never both.
- **Who does what.** The owner answers the facts. A technical advisor walks through the spine and modules and challenges every "I don't know". A lawyer owns the succession and governance questions (QI and QG). No one but the owner sees the map unless the owner shares it.

## Saved files

The tool saves the inventory as a JSON file in one of two forms, and neither can be read without its secret. Binary fields are base64.

- **Passphrase file** (`"format": "serecolipringo-encrypted"`): AES-256-GCM under a key derived from a passphrase of at least 10 characters with PBKDF2-SHA256, 600,000 rounds and a random 16-byte salt, with a random 12-byte nonce for each save. Fields: `format`, `v`, `kdf` (`PBKDF2-SHA256`), `iter`, `salt`, `iv`, `ct`.
- **Sealed copy** (`"format": "serecolipringo-sealed"`): AES-256-GCM under a random 256-bit key split in two by XOR. The file holds one part; the other is shown as 64 hexadecimal characters, to be kept elsewhere. Fields: `format`, `v`, `part`, `iv`, `ct`.

Decrypted, both hold `{"format": "serecolipringo-board", "v": 1, "saved": <ISO 8601 time>, "inv": <the inventory>}`. Every format is version 1. A file with any other format, version, KDF or round count is refused, and a failed decryption opens nothing.

## Test setups

Eight fictional setups, from one page at home to an estate 2-of-2, pin down what the rules must produce. Any change to a question or a scoring rule must keep these results, or change them on purpose and say why. Each setup's full inventory and its per-factor values are in the machine-readable file [test_vectors/vectors.json](test_vectors/vectors.json), as DuraShare does for its arithmetic.

| ID | Setup (pile tested) | Inventory in brief | Modules | Expected computed facts |
| --- | --- | --- | --- | --- |
| T1 | One page at home (savings) | One key on a signer at home; one paper copy in a drawer at home; never checked; nobody else knows | SG | C1: one place · C2: owner alone, minutes · C3: one event · C13: none |
| T2 | Passphrase in memory (savings) | T1 plus a passphrase that exists only in the owner's memory | SG, PP | C1: none without the owner · C2: owner alone, minutes · C3: one event (memory) · C13: none |
| T3 | Classic 2-of-3 (savings) | Signers from two vendors, two at home and one at the office; one metal copy per key, each away from its signer; wallet descriptor only in the coordinator app at home; a parent knows | SG, MS | C1: two places · C2: owner alone, minutes · C3: two events · C13: a parent plus access to the home |
| T4 | Collaborative custody (savings) | 2-of-3; the owner's keys at home and in a bank box hours away; a provider holds the third key, verifies identity, waits and has a duress procedure; power of attorney covers digital assets | SG, MS, PH | C1: two agents · C2: owner alone, hours · C3: two events · C8: the provider knows the owner · C13: through the provider |
| T5 | Shares among family and a lawyer (savings) | One key on a signer at home; words split 3-of-5 with DuraShare and destroyed: three relatives in separate homes, a lawyer, a friend abroad; Split-Key Manifests: A with the owner, B with the lawyer; yearly authenticated audits; plain guide with the lawyer | SG, TH, PH | C1: three holders · C2: owner alone, minutes · C3: four events · C11: recoverable by hand · C12: one jurisdiction · C13: three relatives and the guide |
| T6 | Estate 2-of-2 (savings vault) | Key A on a signer used weekly for a reserve that is also the surrender pile; A split 2-of-4, two shares with the owner, two with sharekeepers in another city, where no single disaster could reach both. Key B comes from dice with a documented method and lives nowhere: split 3-of-6 by hand among professional sharekeepers in three countries, who wait 72 hours and verify owner and family; B's holders rebuild and sign; B also guards a canary watched by a lawyer; each ceremony has Split-Key Manifests: A with the owner at home, B with the lawyer and a copy of B in the owner's bank box; own node | SG, TH, MS, PH, SC | C1: five agents · C2: three sharekeepers, 72 hours, verification · C3: four events · C6: key A weekly, costing the reserve but not the vault, whose bar key B sets · C7: after surrender, three sharekeepers · C12: two jurisdictions · C13: sharekeepers and lawyers |
| T7 | Timelocked inheritance (savings) | The owner's two keys, at home and in a bank box, both must sign; after 12 months without movement the heir's key alone can spend; the owner refreshes yearly on a schedule and has never missed; signers from two vendors; custom miniscript, descriptor with owner and heir | SG, MS, CP | C1: two places now, one holder after a missed refresh · C2: owner alone, hours · C3: two events · C9: heirs' first funds within 12 months |
| T8 | Spending stack (Lightning pile) | Self-hosted node at home; seed in the node's own format, one paper copy at home; channel backup copied automatically elsewhere; no watchtower; admin over Tor | LN | C1: one place · C3: one event · C11: depends on the node software |

**Expected bands** (on the rounded score: Low: 2.0 or less · Mid: 2.5 or 3.0 · High: 3.5 or more)

| ID | Security | Resilience | Coercion | Liquidity | Privacy | Inheritance | Governance |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Low | Low | Low | High | Mid | Low | Low |
| T2 | High | Low | Low | High | Mid | Low | Low |
| T3 | High | Mid | Low | High | Mid | Mid | Low |
| T4 | High | Mid | Low | High | Mid | High | High |
| T5 | High | High | Low | High | High | High | High |
| T6 | High | High | High | Low | Mid | High | High |
| T7 | High (Low if a refresh is missed) | High | Low | High | Mid | Mid | Low |
| T8 | Low | Low | Low | High | High | Low | Low |

T6 is an inheritance-first design: its surrender pile is expected to score Low on Coercion by design, and its vault's Liquidity is Low yet still meets the savings floor of 1. T8 scores Low almost everywhere and still meets every spending floor, which is the point of a spending pile.

## Conformance

Canonical vectors are in [test_vectors/vectors.json](test_vectors/vectors.json). Implementations claiming Serecolipringo v0.1.2 compatibility must reproduce every setup's results there: per pile and domain, the score, the shown score, the floor, the band and every factor.
