import test from 'node:test';
import assert from 'node:assert/strict';
import { digest } from '../scripts/ops/play-stage-write.mjs';
import { preparePromotion, verifyGate, promoteExistingBundle, classifyPublication, verifyHistory } from '../scripts/ops/play-production-promote.mjs';

const now = Date.parse('2026-12-17T10:00:00Z');
const owner = 'krzysztofcal';
const main = 'e'.repeat(40);
const sourceSha = 'a'.repeat(40);
const environment = 'google-play-production-promote';
const build = { runId:90, artifactId:91, artifactDigest:'c'.repeat(64), aabSha256:'b'.repeat(64),
  sourceSha, previousVersionCode:8, versionName:'1.0.5', versionCode:25 };
const evidence = {
  build, track:'internal', acceptedBy:owner, deviceAcceptedAt:'2026-12-16T12:00:00Z',
  receipt:{ runId:90, sourceSha, versionCode:25, versionName:'1.0.5', runAttempt:1, signed:true,
    channel:'production', appId:'pl.kcswh.arcadepoker', signedAabSha256:build.aabSha256,
    unsignedAabSha256:'d'.repeat(64),
    uploadCertificateSha256:'29:0D:12:CA:4B:AE:71:56:AC:36:35:AE:D9:7B:F8:3D:C1:E1:DC:B7:F5:21:4E:75:A2:6C:89:1C:F2:70:58:7E' }
};
const request = { operation:'promote_full_update', workflowSha:main, evidenceSha:'f'.repeat(40), evidencePr:80,
  evidenceDigest:digest(evidence), versionCode:25, publicCode:23, countries:['GB','PL'],
  excludedOnEveryTrack:['DZ','IR','KR','LY','QA','SY','YE'],
  notes:{'pl-PL':'Poprawki','en-US':'Fixes'}, checkedAt:'2026-12-17T09:55:00Z',
  expiresAt:'2026-12-17T10:20:00Z', access:true, launch1140:true, cleanOverview:true, exclusive:true };
const run = '12345';
const prepare = (r=request,e=evidence) => preparePromotion(r,e,run,now);
test('rejects first launch, uncertain authority, unreviewed content or stale evidence', () => {
  for (const change of [{ publicCode:0 },{ publicCode:26 },{ access:false },{ launch1140:false },
    { cleanOverview:false },{ exclusive:false },{ checkedAt:'2026-12-14T09:55:00Z' },{ expiresAt:request.checkedAt },
    { track:'alpha' },{ countries:['GB','GB'] },{ notes:{'en-US':'ok'} },{ evidenceDigest:main }]) {
    assert.throws(() => prepare({...request,...change}));
  }
  for (const change of [{ track:'alpha' },{ acceptedBy:'bot' },{ receipt:null },
    { receipt:{...evidence.receipt,signedAabSha256:'f'.repeat(64)} }]) {
    const e = {...evidence,...change};
    assert.throws(() => prepare({...request,evidenceDigest:digest(e)},e));
  }
  assert.notEqual(prepare().digest,preparePromotion(request,evidence,'777',now).digest);
});

test('only the exact first App dispatch and owner approval on protected main qualify', () => {
  const app = 'arcade-code-agent[bot]';
  const repo = owner + '/arcadePlatform';
  const env = { GITHUB_ACTOR:app, GITHUB_TRIGGERING_ACTOR:app, GITHUB_RUN_ATTEMPT:'1',
    GITHUB_EVENT_NAME:'workflow_dispatch', GITHUB_REF:'refs/heads/main', GITHUB_REPOSITORY:repo,
    GITHUB_RUN_ID:run, GITHUB_WORKFLOW_REF:repo+'/.github/workflows/'+environment+'.yml@refs/heads/main',
    GITHUB_SHA:main, GITHUB_WORKFLOW_SHA:main, PREFLIGHT_DIGEST:prepare().digest };
  const gate = { main:{sha:main}, settings:{ id:4,name:environment,can_admins_bypass:false,
    protection_rules:[{type:'required_reviewers',prevent_self_review:false,reviewers:[{type:'User',reviewer:{login:owner}}]}],
    deployment_branch_policy:{custom_branch_policies:true,protected_branches:false} },
    branches:{total_count:1,branch_policies:[{type:'branch',name:'main'}]},
    approvals:[{user:{login:owner},state:'approved',comment:prepare().approval,environments:[{name:environment,id:4}]}] };
  const verify = (changes,g=gate) => verifyGate({...env,...changes},request,prepare(),g,true);
  verify({});
  for (const change of [{GITHUB_ACTOR:owner},{GITHUB_TRIGGERING_ACTOR:owner},{GITHUB_RUN_ATTEMPT:'2'},
    {GITHUB_WORKFLOW_REF:'other'},{PREFLIGHT_DIGEST:main}]) assert.throws(() => verify(change));
  for (const mutate of [g=>g.main.sha=sourceSha,g=>g.settings.can_admins_bypass=true,
    g=>g.approvals[0].user.login=app,g=>g.approvals[0].comment='',g=>g.branches.total_count=2]) {
    const changed = structuredClone(gate);
    mutate(changed);
    assert.throws(() => verify({},changed));
  }
});

const live = (track,versionCode,state='PUBLISHED') => ({releases:[{track,activeArtifacts:[{versionCode}],
  releaseLifecycleState:'RELEASE_LIFECYCLE_STATE_'+state}]});
const editTrack = (track,code) => ({track,releases:[{versionCodes:[String(code)],status:'completed'}]});
function fake(change=()=>{}) {
  const calls = [];
  let production = editTrack('production',23);
  let committed = false;
  const api = async (method,path,body) => {
    calls.push(method+' '+path);
    const edit = {id:'123'};
    if (method === 'PUT') production = body;
    if (path.includes(':commit')) committed = true;
    const value = {
      '/tracks/production/releases':live('production',committed?25:23),
      '/tracks/internal/releases':live('internal',25),
      '/edits':edit,'/edits/123:validate':edit,
      '/edits/123:commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW':edit,
      '/edits/123/tracks/production':production,
      '/edits/123/tracks/internal':editTrack('internal',25),
      '/edits/123/countryAvailability/production':{countries:[{countryCode:'PL'},{countryCode:'GB'}]},
      '/edits/123/bundles':{bundles:[{versionCode:25,sha256:build.aabSha256}]}
    }[path];
    assert.ok(value,path);
    const response = structuredClone(value);
    change(path,response,committed);
    return response;
  };
  return {calls,submit:(recheck=async()=>{})=>promoteExistingBundle(request,evidence,api,recheck,async()=>{})};
}
test('only one full existing-bundle update and one review-safe commit', async () => {
  const f = fake();
  assert.equal(await f.submit(),'published_needs_console');
  assert.deepEqual(f.calls.filter(c=>!c.startsWith('GET')),['POST /edits','PUT /edits/123/tracks/production',
    'POST /edits/123:validate','POST /edits/123:commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW']);
});
test('drift, unexpected edit, competing writer and lost approval always stop before commit',async () => {
  for (const [path,change] of [['/tracks/internal/releases',v=>v.releases[0].track='alpha'],
    ['/tracks/production/releases',v=>v.releases=[]],['/edits',v=>v.id='../1'],
    ['/bundles',v=>v.bundles[0].sha256=main],['/countryAvailability/production',v=>v.restOfWorld=true],
    ['/tracks/internal',v=>v.releases[0].status='halted'],['/tracks/production',v=>v.releases[0].userFraction=0.1],
    [':validate',()=>{throw new Error('conflict');}]]) {
    const f = fake((p,v)=>{if(p.endsWith(path))change(v);});
    await assert.rejects(f.submit());
    assert.ok(!f.calls.some(c=>c.includes(':commit')));
  }
  let checks = 0;
  const f = fake();
  await assert.rejects(f.submit(async()=>{if(++checks===2)throw new Error('stale');}));
  assert.ok(!f.calls.some(c=>c.includes(':commit')));
});
test('timeout and in-review conflict reconcile with reads only',async () => {
  for (const status of [undefined,400]) {
    const f = fake((p,v,committed)=>{
      if(p.includes(':commit'))throw Object.assign(new Error('uncertain'),{status});
      if(committed)v.releases=live('production',23).releases;
    });
    assert.equal(await f.submit(),status?'uncommitted':'ambiguous');
    assert.equal(f.calls.filter(c=>c.includes(':commit')).length,1);
    assert.ok(f.calls.at(-1).startsWith('GET'));
  }
});

test('after expiry only the reviewed main record, successful run and historical approval qualify',async () => {
  const name = owner+'/arcadePlatform';
  const approved = '2026-12-16T13:00:00Z';
  const history = {
    'actions/runs/90':{id:90, workflow_id:1, event:'workflow_dispatch',head_branch:'main',
      head_repository:{full_name:name},head_sha:sourceSha,run_attempt:1,conclusion:'success',status:'completed',
      updated_at:'2026-12-15T08:00:00Z'},
    'actions/runs/90/attempts/1/jobs':{total_count:4,jobs:['release-aab','sign-aab','play-preflight','play-publish']
      .map(name=>({name,conclusion:'success',started_at:'2026-12-15T07:00:00Z'}))},
    'actions/workflows/android-release-aab.yml':{id:1,path:'.github/workflows/android-release-aab.yml'},
    'actions/runs/90/approvals':[{user:{login:owner},state:'approved',environments:[{name:'google-play-production-internal'}]}],
    'pulls/80':{merged:true,base:{ref:'main',repo:{full_name:name}},head:{sha:main},
      merge_commit_sha:request.evidenceSha,merged_at:approved},
    'pulls/80/reviews?per_page=100':[{user:{login:owner},state:'APPROVED',commit_id:main,
      submitted_at:approved,body:'ACCEPT INTERNAL '+request.evidenceDigest}],
    ['contents/docs/play-release-evidence/25.json?ref='+request.evidenceSha]:{
      type:'file',encoding:'base64',content:Buffer.from(JSON.stringify(evidence)).toString('base64')},
    ['compare/'+sourceSha+'...'+request.evidenceSha+'?per_page=1']:{status:'ahead'}
  };
  const later = now+10*86400000;
  const verify = (data,time=later)=>verifyHistory(request,evidence,path=>data[path],time);
  await verify(history);
  await assert.rejects(verify(history,now));
  for (const mutate of [h=>h['actions/runs/90'].run_attempt=2,h=>h['actions/runs/90/approvals']=[],
    h=>h['pulls/80'].merged_at='2026-12-30T12:00:00Z',h=>h['pulls/80/reviews?per_page=100'][0].body='ok',
    h=>h['actions/runs/90/attempts/1/jobs'].jobs[3].conclusion='skipped']) {
    const changed = structuredClone(history);
    mutate(changed);
    await assert.rejects(verify(changed));
  }
});
test('held, rejected, halted and serving remain distinct after submission',()=>{
  const classify = (state,confirmation,code=25)=>classifyPublication(live('production',code,state),request,confirmation,now);
  assert.equal(classify('IN_REVIEW'),'in_review');
  assert.equal(classify('NOT_APPROVED'),'rejected');
  assert.equal(classify('APPROVED_NOT_PUBLISHED'),'awaiting_owner_publish');
  assert.equal(classify('PUBLISHED',null,26),'superseded');
  assert.equal(classify('PUBLISHED',null,23),'ambiguous');
  const verified = {owner,checkedAt:'2026-12-17T09:59:00Z',versionCode:25,status:'completed',percent:100,
    countriesDigest:digest(request.countries)};
  assert.equal(classify('PUBLISHED',verified),'serving');
  assert.equal(classify('PUBLISHED',{...verified,status:'halted'}),'halted');
  for(const delta of [{versionCode:24},{percent:20},{countriesDigest:main},{checkedAt:request.checkedAt}])
    assert.equal(classify('PUBLISHED',{...verified,...delta}),'published_needs_console');
});

test('the validated edit is reread and must still match the approved notes and countries',async () => {
  for (const drift of ['notes','countries']) {
    let validated = false;
    const f = fake((path,value)=>{
      if(path.endsWith(':validate'))validated=true;
      if(validated && drift==='notes' && path.endsWith('/tracks/production'))
        value.releases[0].releaseNotes[0].text='Changed';
      if(validated && drift==='countries' && path.includes('countryAvailability'))
        value.countries[0].countryCode='US';
    });
    await assert.rejects(f.submit(),/release_notes_changed|countries_changed/);
    assert.ok(!f.calls.some(c=>c.includes(':commit')));
  }
});

test('owner confirms all seven exclusions and Play cannot include a restricted market',async () => {
  assert.throws(()=>prepare({...request,excludedOnEveryTrack:undefined}));
  for (const country of ['DZ','IR','KR','LY','QA','SY','YE']) {
    assert.throws(()=>prepare({...request,excludedOnEveryTrack:request.excludedOnEveryTrack.filter(c=>c!==country)}));
    assert.throws(()=>prepare({...request,countries:[country]}),/restricted_market/);
    const f = fake((path,value)=>{
      if(path.includes('countryAvailability')) value.countries.push({countryCode:country});
    });
    await assert.rejects(f.submit(),/restricted_market/);
    assert.ok(!f.calls.some(c=>c.startsWith('PUT') || c.includes(':commit')));
  }
});
