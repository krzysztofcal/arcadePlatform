import { digest, writeThenRead } from './play-stage-write.mjs';

const releases = '/tracks/alpha/releases';
const prefix = 'RELEASE_LIFECYCLE_STATE_';
const published = prefix + 'PUBLISHED';
const accepted = new Set([published, prefix + 'IN_REVIEW', prefix + 'APPROVED_NOT_PUBLISHED']);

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

export async function publishAlpha(r, {api,upload}, binary) {
  check(r.track === 'alpha','alpha_track_required');
  const read = () => api('GET',releases);
  const before = await read();
  const rows = list(before);
  check(r.previousVersionCode === 0 ? rows.length === 0 :
    rows.length === 1 && exact(rows[0],r.previousVersionCode) &&
      rows[0].releaseLifecycleState === published, 'alpha_baseline_changed');

  const edit = await api('POST','/edits',{});
  check(typeof edit.id === 'string' && /^[0-9]{1,40}$/.test(edit.id),'edit_id_invalid');
  const path = '/edits/' + edit.id;
  const bundle = await upload(edit.id,binary);
  check(bundle.versionCode === r.versionCode && bundle.sha256 === r.aabSha256,'alpha_upload_mismatch');
  const track = await api('PUT',path + '/tracks/alpha',{
    track:'alpha', releases:[{versionCodes:[String(r.versionCode)],status:'completed'}]
  });
  const staged = track.releases?.[0];
  check(track.track === 'alpha' && track.releases?.length === 1 && staged?.status === 'completed' &&
    staged.versionCodes?.length === 1 && staged.versionCodes[0] === String(r.versionCode),'alpha_edit_mismatch');
  await api('POST',path + ':validate');
  check(digest(await read()) === digest(before),'alpha_snapshot_changed');
  const result = await writeThenRead(() => api('POST',path + ':commit'),read,state => confirm(state,r));
  return result.releases.find(row => exact(row,r.versionCode)).releaseLifecycleState;
}
