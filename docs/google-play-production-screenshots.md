# Arcade Poker screenshot replacement

[Google Play screenshot galleries](../.github/workflows/google-play-production-screenshots.yml) replaces selected screenshot groups on the shared default listing of `pl.kcswh.arcadepoker`. The update can reach users on every track. This workflow does not modify releases, countries, products, listing text, icons, graphics outside the selected screenshot groups or custom listings. [Images](https://developers.google.com/android-publisher/api-ref/rest/v3/edits.images) has no documented alt-text field. Check localized descriptions in Console.

**Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without a Korean GRAC rating.** The workflow neither checks nor changes targeting.

## One-time setup by the owner after merge and separate activation approval

1. Create a dedicated [service account](https://developers.google.com/android-publisher/getting_started) named `play-console-prod-screenshots` in the existing Cloud project. Grant no Cloud project roles. Use the existing owner-only Termux route.

   ```bash
   ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 '/usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts create play-console-prod-screenshots --display-name="Arcade Poker screenshots"'
   ```

2. In Play Console → Users and permissions, invite `play-console-prod-screenshots@arcade-hub-stage-1100.iam.gserviceaccount.com` for **Arcade Poker only**. Select **View app information (read-only)** and **Manage store presence**. The [Play grant](https://developers.google.com/android-publisher/api-ref/rest/v3/grants) is broader than screenshots. Leave account-wide, release, policy, user management and financial data access off. Keep the existing readers and writers unchanged.
3. In repository Settings → Environments create [google-play-production-screenshots](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments). Require only user `krzysztofcal`, allow self-review, disable admin bypass and select exactly one custom **branch** policy `main`. No tags or wildcards. Verify this before adding secrets. Never approve another workflow for this environment.
4. Generate a random 32-byte key as **64 lowercase hex characters** in a password manager. Retain it independently for recovery. Add it as the environment secret `SCREENSHOTS_BACKUP_KEY`. Use the following Termux block once to transfer the dedicated [service account key](https://cloud.google.com/sdk/gcloud/reference/iam/service-accounts/keys/create) to the same environment. Never paste either value into chat, a file in the repo or a workflow input.

   ```bash
   (
     set -euo pipefail
     set +x
     umask 077
     tmp=$(mktemp -d)
     trap 'rm -f "$tmp/key.json"; rmdir "$tmp"' EXIT
     ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; k=$(mktemp -d); trap '\''rm -f "$k/key.json"; rmdir "$k"'\'' EXIT; /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts keys create "$k/key.json" --iam-account=play-console-prod-screenshots@arcade-hub-stage-1100.iam.gserviceaccount.com >&2; cat "$k/key.json"' > "$tmp/key.json"
     test -s "$tmp/key.json"
     gh secret set PLAY_SCREENSHOTS_JSON --repo krzysztofcal/arcadePlatform --env google-play-production-screenshots < "$tmp/key.json"
   )
   ```

   If anything fails, stop and inspect the key inventory. Revoke any orphan key before creating another. Use the [GitHub CLI secret command](https://cli.github.com/manual/gh_secret_set) from the owner's authenticated session only.

## Prepare and inspect the exact gallery

The coordinator obtains owner approval for the specific images **before making any public copy**. This repository, image links, dispatch inputs and summaries are public. Use the verified Android exports only. Exclude account data, private hands, browser simulations, seasonal artwork past its end date, contact sheets and review files. Check each locale and device against the installed build and [Google Play guidance](https://support.google.com/googleplay/android-developer/answer/9866151). Preserve the previous original files separately.

Use a separate data-only branch of this repository with only the approved PNGs under `docs/play-store-listing/screenshots/`. No PR or merge of the images is required. Pin its full commit SHA. The coordinator uses the project GitHub App. The trusted workflow runs only from current main and reads [raw bytes](https://docs.github.com/en/rest/repos/contents) at that SHA. It never checks out or executes the data branch.

| Request target | Directory | Example file | Existing Play slot |
| --- | --- | --- | --- |
| EN-phone | EN-phone | EN-phone-01-offline-turn.png | en-US phone |
| PL-phone | PL-phone | PL-phone-01-online-flop.png | pl-PL phone |
| EN-tablet7 or EN-tablet10 | EN-tablet | EN-tablet-01-flop.png | en-US 7-inch or 10-inch |
| PL-tablet7 or PL-tablet10 | PL-tablet | PL-tablet-01-online-flop.png | pl-PL 7-inch or 10-inch |

Each target replaces **all** existing screenshots in that slot. Omitted targets stay untouched. Include both tablet targets only if the same screenshots represent both layouts. The tool requires 3–8 phone or 4–8 tablet RGB PNGs, portrait 9:16, at least 1080 pixels wide, at most 3840 high, up to 8,000,000 bytes each. Number consecutively from 01. Use lowercase letters, digits and hyphens in the filename suffix. Only optional physical resolution metadata is supported. Preserve the correct language in every frame. The tool checks bytes and file names. Humans check what they depict.

From the trusted checkout with Node 22, set `source` to the data commit and `gallery` to the directory containing the exported folders. Example for the existing US phone listing:

```bash
request=$(node scripts/ops/play-production-screenshots.mjs request "$source" "$gallery" EN-phone)
```

Append any other approved targets to the same command. If the old files need a separate source, complete the encrypted originals procedure below **before dispatch**. Check the request against the owner's instructions. After separate GO for those targets, dispatch **once** with the approved App launcher:

```bash
ghx workflow run google-play-production-screenshots.yml -R krzysztofcal/arcadePlatform --ref main -f request="$request"
```

## Encrypted originals for the previous gallery

[Run 52750939489](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52750939489) stopped at `backup_hash_mismatch` before replacement. The [Images API](https://developers.google.com/android-publisher/api-ref/rest/v3/edits.images) provides a preview URL and a hash of the uploaded image. The downloaded preview may have different bytes. A new approved request can supply the original files in an encrypted pack. This does not change the new gallery or relax its format checks.

1. Verify the original PNGs or JPEGs against the private export. Use up to 48 files, each at most 8,000,000 bytes. Keep the pack below 64,000,000 bytes including framing. Only include files for the requested slots. Keep the source files and key outside all checkouts. From the trusted checkout, set `private` to a new directory outside Git and `old` to the verified source directory. Use a fresh key per pack.

   ```bash
   (
     set -eu
     umask 077
     mkdir -m 700 "$private"
     node --input-type=module - "$private" "$old"/phone/*.png "$old"/tablet/*.png <<'NODE'
   import { readFileSync, writeFileSync } from 'node:fs'
   import { join } from 'node:path'
   import { createHash } from 'node:crypto'
   import { sealOriginals, openOriginals } from './scripts/ops/play-screenshot-files.mjs'
   const [dir,...files] = process.argv.slice(2)
   const images = files.map(file => readFileSync(file))
   const {encrypted,key} = sealOriginals(images)
   const check = openOriginals(encrypted,key)
   for (const b of images) {
     if (!check.get(createHash('sha256').update(b).digest('hex'))?.equals(b)) throw Error('STOP')
   }
   writeFileSync(join(dir,'transfer.key'),key,{flag:'wx',mode:0o600})
   writeFileSync(join(dir,'originals.enc'),encrypted,{flag:'wx',mode:0o600})
   NODE
     sha256sum "$private/originals.enc"
   )
   ```

2. With explicit owner approval, publish **only** `originals.enc` at `docs/play-store-listing/screenshots/originals.enc` in a separate data-only commit. Inspect the tree and compare the ciphertext hash after download. Never stage the directory. The pack uses [Node AES-256-GCM](https://nodejs.org/docs/latest-v22.x/api/crypto.html) with a fresh random 32-byte key, a 12-byte IV and a 16-byte tag. It contains length-prefixed images without paths. The ciphertext and its length will be public.
3. The owner transfers only the separate key through a trusted channel into the protected `google-play-production-screenshots` environment as `SCREENSHOTS_ORIGINALS_KEY`. Use [gh secret set](https://cli.github.com/manual/gh_secret_set) with standard input and shell tracing off. Verify the environment protections first. Never send the key in chat, arguments, URLs or dispatch inputs. Never reuse the recovery key. Remove the local transfer key after verified transfer. The owner can remove the temporary environment secret once the run finishes. Keep `SCREENSHOTS_BACKUP_KEY` for recovery.
4. Add the data commit and ciphertext checksum to the existing request. Set `originals_sha` to the full commit ID and `pack_sha256` to the verified lowercase digest.

   ```bash
   request=$(node -e 'const [request,sourceSha,sha256]=process.argv.slice(1)
     process.stdout.write(JSON.stringify({...JSON.parse(request),originals:{sourceSha,sha256}}))' \
     "$request" "$originals_sha" "$pack_sha256")
   ```

5. Verify both pins in the review summary. The approval digest binds them to the new images, workflow SHA and run. The review job verifies ciphertext only. The protected backup step authenticates and decrypts it before opening a Play edit. Each current Play hash must match an original. Play determines the order, including any repeats. Unused originals stay out of the backup. Missing matches stop the operation without falling back to previews. The apply step has no transfer key. Keep the same approval, encrypted backup, drift and readback checks below.

## Owner review and recovery

1. Confirm the first attempt, trusted App actor, current main SHA, source SHA, previews, order, counts and SHA-256 values in the review summary. Confirm the exact existing languages, distribution exclusions and a clean **Publishing overview**. No unsent changes, drafts awaiting submission, other edits, concurrent Play workflows or reviews. Keep Console editing paused until completion. GitHub serializes only this workflow. The [Edits API](https://developers.google.com/android-publisher/edits) can invalidate edits and cannot prove that the Console queue is empty.
2. If all checks pass, use Review deployments → google-play-production-screenshots. Copy the full generated `OWNER screenshots … CLEAN` line from the review summary into the approval comment and approve. A changed main, rerun or mismatched approval fails closed.
3. The protected job snapshots selected slots in a disposable edit. Without a pack, the job checks preview downloads against the original hashes and rejects unsupported hosts and redirects. Both paths require matching bytes for every current image. The job encrypts the original bytes and checksums with GnuPG and stores an [Actions artifact](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts) for 30 days subject to repository limits. Download the backup promptly. Only encrypted data may enter this public artifact.
4. After artifact upload the job rechecks inputs and current image hashes in a fresh edit. It uploads sequentially, checks order and hashes, [validates](https://developers.google.com/android-publisher/api-ref/rest/v3/edits/validate), checks approval again and [commits](https://developers.google.com/android-publisher/api-ref/rest/v3/edits/commit) once with `ERROR_IF_IN_REVIEW`. Identical galleries skip the write. A failed operation before commit discards the edit where possible. Interrupted edits may expire.
5. A fresh edit verifies the committed hashes. A successful readback confirms Publisher state only. Check actual publication, localized previews and alt text in Console. On timeout, failure, missing evidence or uncertain commit, stop. Check Console and approval history before requesting a new decision. Never rerun or automatically roll back.
6. To recover, extract the artifact ZIP to an empty private folder. With GnuPG installed, run the following there and enter the saved key at its prompt.

   ```bash
   (
     set -eu
     gpg --output previous.tar --decrypt screenshots.tar.gpg
     tar -xf previous.tar
     test -f SHA256SUMS
     if test -s SHA256SUMS; then sha256sum -c SHA256SUMS; fi
   )
   ```

   Files are numbered in the old order under language and Play image type. An empty directory means no previous screenshots in that slot. After checking every checksum, restore in Console with separate owner approval, including any previous JPEGs or empty slots. Keep backups private.

## Offline verification

Run `node --test tests/play-production-*.test.mjs tests/play-stage-write.test.mjs tests/play-alpha.test.mjs` with Node 22, GNU tar and GnuPG. PRs run synthetic checks only. The first live run still needs verification of preview availability, unchanged image hashes and ordering, owner grants and review state.
