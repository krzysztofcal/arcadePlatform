import { digest, writeThenRead } from './play-stage-write.mjs';

const releases = '/tracks/alpha/releases';
const prefix = 'RELEASE_LIFECYCLE_STATE_';
const published = prefix + 'PUBLISHED';
const accepted = new Set([published, prefix + 'IN_REVIEW', prefix + 'APPROVED_NOT_PUBLISHED']);
// Play can serve the pre-commit track for a moment after a successful commit (VC12, run 49279012382).
// Re-read only; the commit itself is never repeated.
const readbackAttempts = 6;
const readbackDelayMs = 5000;
const pause = ms => new Promise(resolve => setTimeout(resolve,ms));

function check(ok, code) {
  if (!ok) throw new Error(code);
}

// The list API may omit an empty repeated field. Never infer an empty track from a failed read.
function list(state) {
  check(state && typeof state === 'object' && !Array.isArray(state) &&
    Object.keys(state).every(key => key === 'releases') &&
    (!Object.hasOwn(state,'releases') || Array.isArray(state.releases)), 'alpha_response_invalid');
  return state.releases ?? [];
}

function exact(release, code) {
  return release?.track === 'alpha' && release.activeArtifacts?.length === 1 &&
    release.activeArtifacts[0].versionCode === code;
}

function confirm(state, request) {
  const rows = list(state);
  const target = rows.filter(row => exact(row,request.versionCode));
  if (target.length !== 1 || !accepted.has(target[0].releaseLifecycleState)) return false;
  // While Google reviews a replacement the old release may still be serving.
  return rows.length === 1 || (rows.length === 2 && request.previousVersionCode > 0 &&
    target[0].releaseLifecycleState !== published &&
    rows.some(row => exact(row,request.previousVersionCode) && row.releaseLifecycleState === published));
}

// edits.tracks.list explicitly includes tracks without releases. Never treat a failed
// history lookup, missing track, or unrecognised release shape as proof of emptiness.
async function emptyAlpha(api,path) {
  const result = await api('GET',path + '/tracks');
  const tracks = result?.tracks;
  check(Array.isArray(tracks),'alpha_inventory_invalid');
  const matches = tracks.filter(item => item?.track === 'alpha');
  const row = matches[0];
  check(matches.length === 1 && (!Object.hasOwn(row,'releases') ||
    (Array.isArray(row.releases) && row.releases.length === 0)), 'alpha_not_empty');
  return row;
}

export async function publishAlpha(r, {api,upload,wait = pause}, binary, mark = () => {}) {
  check(r.track === 'alpha','alpha_track_required');
  mark('checking_baseline');
  const read = () => api('GET',releases);
  const first = r.previousVersionCode === 0;
  let before;
  if (!first) {
    before = await read();
    const rows = list(before);
    check(rows.length === 1 && exact(rows[0],r.previousVersionCode) &&
      rows[0].releaseLifecycleState === published, 'alpha_baseline_changed');
  }

  mark('opening_edit');
  const edit = await api('POST','/edits',{});
  check(typeof edit.id === 'string' && /^[0-9]{1,40}$/.test(edit.id),'edit_id_invalid');
  const path = '/edits/' + edit.id;
  mark('checking_edit');
  if (first) before = await emptyAlpha(api,path);
  mark('uploading');
  const bundle = await upload(edit.id,binary);
  check(bundle.versionCode === r.versionCode && bundle.sha256 === r.aabSha256,'alpha_upload_mismatch');
  mark('rechecking_edit');
  if (first) check(digest(await emptyAlpha(api,path)) === digest(before),'alpha_snapshot_changed');
  mark('staging');
  const track = await api('PUT',path + '/tracks/alpha',{
    track:'alpha', releases:[{versionCodes:[String(r.versionCode)],status:'completed'}]
  });
  const staged = track.releases?.[0];
  check(track.track === 'alpha' && track.releases?.length === 1 && staged?.status === 'completed' &&
    staged.versionCodes?.length === 1 && staged.versionCodes[0] === String(r.versionCode),'alpha_edit_mismatch');
  mark('validating');
  await api('POST',path + ':validate');
  // Play invalidates the edit on concurrent Console changes. Check the staged
  // first release again after validation, before the single commit attempt.
  if (first) {
    const verified = await api('GET',path + '/tracks/alpha');
    check(digest(verified) === digest(track),'alpha_staged_snapshot_changed');
  } else {
    check(digest(await read()) === digest(before),'alpha_snapshot_changed');
  }
  mark('committing');
  const result = await writeThenRead(() => api('POST',path + ':commit'),async () => {
    let state;
    for (let attempt = 0; attempt < readbackAttempts; attempt++) {
      if (attempt > 0) await wait(readbackDelayMs);
      mark('reading_back');
      state = await read();
      if (confirm(state,r)) break;
    }
    return state;
  },state => confirm(state,r));
  return result.releases.find(row => exact(row,r.versionCode)).releaseLifecycleState;
}
