import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { environmentFailures, ownerApproved } from '../www-release-actions.mjs';
import { digest, github, publisherTransport, verifyDispatch } from './play-stage-write.mjs';
import { parseRequest, localRequest, loadImages, loadOriginals, openOriginals, backup } from './play-screenshot-files.mjs';

const owner = 'krzysztofcal';
const environment = 'google-play-production-screenshots';
const workflow = owner+'/arcadePlatform/.github/workflows/'+environment+'.yml@refs/heads/main';
const writer = 'play-console-prod-screenshots@arcade-hub-stage-1100.iam.gserviceaccount.com';
const pkg = 'pl.kcswh.arcadepoker';
const matches = (s,re) => typeof s === 'string' && re.test(s);
function check(ok,code) { if (!ok) throw new Error(code); }
const mapValues = (map,fn) => Object.fromEntries(Object.entries(map).map(([k,v])=>[k,fn(v)]));
const hashes = rows => rows.map(row=>row.sha256);
const fingerprints = map => mapValues(map,hashes);

export function approval(env,request) {
  const id = digest({request, main:env.GITHUB_SHA, run:env.GITHUB_RUN_ID});
  return { digest:id, comment:'OWNER screenshots '+id+' CLEAN' };
}

export function verifyGate(env,request,{main,settings,branches,approvals},protectedJob) {
  verifyDispatch(env);
  check(env.GITHUB_WORKFLOW_REF === workflow && matches(env.GITHUB_SHA,/^[a-f0-9]{40}$/) &&
    env.GITHUB_WORKFLOW_SHA === env.GITHUB_SHA && main.sha === env.GITHUB_SHA,'main_or_workflow_changed');
  check(settings.name === environment && Number.isSafeInteger(settings.id) && settings.id>0 &&
    branches.total_count === 1 && environmentFailures(settings,branches,owner).length === 0,'environment_invalid');
  if (protectedJob) {
    const proof = approval(env,request);
    check(env.PREFLIGHT_DIGEST === proof.digest && ownerApproved(approvals,environment,owner) &&
      approvals.length === 1 && approvals[0].comment === proof.comment &&
      approvals[0].environments.length === 1 && approvals[0].environments[0].id === settings.id,
      'exact_owner_approval_missing');
  }
}

async function gate(env,request,protectedJob) {
  verifyDispatch(env);
  const [main,settings,branches,approvals] = await Promise.all([
    github('commits/main'), github('environments/'+environment),
    github('environments/'+environment+'/deployment-branch-policies'),
    protectedJob && github('actions/runs/'+env.GITHUB_RUN_ID+'/approvals')
  ]);
  verifyGate(env,request,{main,settings,branches,approvals},protectedJob);
}

export async function authorize(credentials) {
  const {api:send,uploadScreenshot} = await publisherTransport(credentials,writer,pkg);
  async function api(method,path,body) {
    const gallery = /^\/edits\/\d{1,40}\/listings\/(en-US|pl-PL)\/(phoneScreenshots|sevenInchScreenshots|tenInchScreenshots)$/.test(path);
    check((method==='GET' && (gallery || /^\/edits\/\d{1,40}\/listings$/.test(path))) ||
      (method==='DELETE' && (gallery || /^\/edits\/\d{1,40}$/.test(path))) ||
      (method==='POST' && (path==='/edits' ||
        /^\/edits\/\d{1,40}:(validate|commit\?changesInReviewBehavior=ERROR_IF_IN_REVIEW)$/.test(path))),
      'image_endpoint_invalid');
    return send(method,path,body);
  }
  return {api,uploadScreenshot};
}

async function open(api) {
  const edit = await api('POST','/edits',{});
  check(matches(edit?.id,/^[0-9]{1,40}$/),'edit_id_invalid');
  return edit.id;
}

function verifyImages(rows) {
  check(Array.isArray(rows) && rows.length<=8 && rows.every(item=>matches(item?.sha256,/^[a-f0-9]{64}$/)),
    'image_inventory_invalid');
  return rows;
}

async function inventory(api,id,slots) {
  const root = '/edits/'+id+'/listings';
  const data = await api('GET',root);
  const result = {};
  for (const slot of slots) {
    check(/^(en-US|pl-PL)\/(phoneScreenshots|sevenInchScreenshots|tenInchScreenshots)$/.test(slot),
      'invalid_slot');
    check(Array.isArray(data?.listings) && data.listings.filter(l=>l.language===slot.split('/')[0]).length===1,
      'existing_language_required');
    const page = await api('GET',root+'/'+slot);
    // Protobuf JSON may encode an empty repeated field as {}.
    result[slot] = verifyImages(page && Object.getPrototypeOf(page)===Object.prototype &&
      !Object.keys(page).length ? [] : page?.images);
  }
  return result;
}

export async function snapshot({api},slots,save) {
  const id = await open(api);
  try {
    const old = await inventory(api,id,slots);
    await save(old);
    return digest(fingerprints(old));
  } finally {
    await api('DELETE','/edits/'+id);
  }
}

// Never write on backup drift. The only commit is outside the discard-on-error block.
export async function replace(client,expected,bytes,before,recheck) {
  const {api,uploadScreenshot} = client;
  const slots = Object.keys(expected);
  const id = await open(api);
  const path = '/edits/'+id;
  let committing = false;
  try {
    const current = fingerprints(await inventory(api,id,slots));
    check(digest(current)===before,'backup_stale');
    if (digest(current)===digest(expected)) return 'unchanged';
    for (const slot of slots) {
      if (digest(current[slot])===digest(expected[slot])) continue;
      if (current[slot].length) {
        const {deleted} = await api('DELETE',path+'/listings/'+slot);
        check(digest(hashes(verifyImages(deleted)).sort())===digest([...current[slot]].sort()),'delete_unconfirmed');
      }
      for (const [i,image] of bytes[slot].entries()) {
        const uploaded = await uploadScreenshot(id,slot,image);
        check(uploaded?.image?.sha256===expected[slot][i],'upload_unconfirmed');
      }
    }
    const staged = await inventory(api,id,slots);
    check(digest(fingerprints(staged))===digest(expected),'staged_images_mismatch');
    check((await api('POST',path+':validate'))?.id===id,'validation_unconfirmed');
    await recheck();
    committing = true;
  } finally {
    if (!committing) await api('DELETE',path);
  }

  try {
    const result = await api('POST',path+':commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW');
    check(result?.id===id,'commit_invalid');
  } catch (error) {
    throw new Error(error.status===400 ? 'commit_rejected_check_console' : 'commit_unknown_check_console');
  }
  try {
    check(await snapshot(client,slots,async()=>{})===digest(expected),'readback_mismatch');
  } catch {
    throw new Error('committed_readback_unconfirmed_check_console');
  }
  return 'committed_readback_ok';
}

async function main(mode,env) {
  if (mode==='request') {
    const [sha,dir,...targets]=process.argv.slice(3);
    process.stdout.write(JSON.stringify(await localRequest(sha,dir,targets))+'\n');
    return;
  }
  const request = JSON.parse(env.PLAY_REQUEST);
  const plan = parseRequest(request);
  const summary = text=>appendFile(env.GITHUB_STEP_SUMMARY,text+'\n');
  const output = (key,value)=>appendFile(env.GITHUB_OUTPUT,key+'='+value+'\n');
  const recheck = ()=>gate(env,request,true);
  await gate(env,request,mode!=='review');
  if (mode==='review') {
    await loadImages(request.sourceSha,plan);
    if (request.originals) await loadOriginals(request.originals);
    const proof = approval(env,request);
    await summary('## Replace Arcade Poker screenshots · '+pkg+'\n\nMain '+env.GITHUB_SHA+
      ' · Image source '+request.sourceSha+'\n\nOnly approve after checking the exact images and order. '+
      'Confirm exclusive editing and a clean Publishing overview, including no pending or in-review changes. '+
      'Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. '+
      'Do not appeal without a Korean GRAC rating.\n\nRequired approval comment\n\n\`'+proof.comment+'\`');
    if (request.originals) {
      await summary('Encrypted originals for backup only · commit '+request.originals.sourceSha+
        ' · SHA-256 '+request.originals.sha256);
    }
    for (const [slot,files] of Object.entries(plan)) {
      await summary('\n### '+slot+'\n');
      for (const f of files) {
        const folder = f.name.split('-').slice(0,2).join('-');
        await summary('- ['+f.name+'](https://github.com/'+env.GITHUB_REPOSITORY+'/blob/'+request.sourceSha+
          '/docs/play-store-listing/screenshots/'+folder+'/'+f.name+') '+f.sha256);
      }
    }
    await output('digest',proof.digest);
    return;
  }
  if (mode==='approved') return;
  const auth = ()=>authorize(JSON.parse(env.PLAY_SCREENSHOTS_JSON));
  if (mode==='backup') {
    const originals = request.originals
      ? openOriginals(await loadOriginals(request.originals),env.SCREENSHOTS_ORIGINALS_KEY)
      : undefined;
    const before = await snapshot(await auth(),Object.keys(plan),
      old=>backup(env.RUNNER_TEMP,old,env.SCREENSHOTS_BACKUP_KEY,fetch,originals));
    await output('before',before);
    await summary('Previous gallery digest '+before);
    return;
  }
  check(mode==='apply' && matches(env.BACKUP_ID,/^[1-9]\d*$/) &&
    matches(env.BEFORE,/^[a-f0-9]{64}$/),'backup_required');
  const bytes = await loadImages(request.sourceSha,plan);
  const result = await replace(await auth(),fingerprints(plan),bytes,env.BEFORE,recheck);
  await summary('Screenshot result \`'+result+'\` · backup artifact '+env.BACKUP_ID+
    '. Confirm review and publication in Play Console.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2],process.env).catch(error=>{
    const code = matches(error?.message,/^[a-z][a-z0-9_]{2,80}$/) ? error.message : 'screenshots_unconfirmed';
    console.error(code+'. Stop. Check Play Console before any new operation.');
    process.exitCode = 1;
  });
}
