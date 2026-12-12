# Release Verification

What release signatures and checksums prove, and how to verify a published release of the setup board.

## Signed artifacts

For tag `vX.Y.Z`:

| File | Signature |
|------|-----------|
| `serecolipringo.html` | `serecolipringo.html.asc` |
| `CHECKSUMS.txt` | `CHECKSUMS.txt.asc` |
| `CHECKSUMS.json` | `CHECKSUMS.json.asc` |

The signed git tag authenticates the repository commit. Detached `.asc` files authenticate the downloadable blobs.

## Automated gate (maintainers)

Publishing a GitHub Release triggers **Release Verify** (`.github/workflows/release.yml`). It fails unless:

- The tag is signed and matches the version in `package.json`, the page header of `serecolipringo.html`, `SPEC.md`, and a dated `CHANGELOG.md` section
- Required CI checks succeeded on the tagged commit
- All six release assets exist
- GPG signatures verify with the GRIFORTIS public key
- Checksums match the published HTML
- The downloaded HTML matches the file at the tagged commit
- The engine and browser conformance tests pass on the tag

Do not announce a release until this workflow is green.

## User verification

```bash
gpg --import GRIFORTIS-PGP-PUBLIC-KEY.asc
gpg --fingerprint security@grifortis.com
# Expected: 7921 FD56 9450 8DA4 020E 671F 4CFE 6248 C57F 15DF

export VERSION="v0.1.2"
# Download the six published assets for this tag:
# serecolipringo.html, serecolipringo.html.asc,
# CHECKSUMS.txt, CHECKSUMS.txt.asc,
# CHECKSUMS.json, CHECKSUMS.json.asc

gpg --verify serecolipringo.html.asc serecolipringo.html
gpg --verify CHECKSUMS.txt.asc CHECKSUMS.txt
gpg --verify CHECKSUMS.json.asc CHECKSUMS.json
sha256sum -c CHECKSUMS.txt --ignore-missing
```

## What verification does not prove

- The questions, scores and floors are right for your setup: the specification has not been independently reviewed
- The tool is audited, or is financial, legal or tax advice
- The board you build is safe to keep anywhere: it maps who holds what and where, so keep it encrypted and apart from the pieces it describes
