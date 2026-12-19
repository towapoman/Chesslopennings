// Check that Google sign-in merges unsigned friends and keeps the local friend code.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, '..', '..', 'account.js'), 'utf8');

function grab(name) {
  const start = src.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('missing ' + name);
  let i = src.indexOf('{', start), n = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') n++;
    else if (src[i] === '}') {
      n--;
      if (!n) return src.slice(start, i + 1);
    }
  }
  throw new Error('unclosed ' + name);
}

const store = {};
global.localStorage = {
  getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; },
  key: i => Object.keys(store)[i] || null,
  get length() { return Object.keys(store).length; }
};
global.SKIP = new Set(['ot.bsnap', 'ot.liTok', 'ot.liPkce', 'ot.liAfter', 'ot.liScope', 'ot.p2g', 'ot.onLive', 'ot.accUid', 'ot.accT', 'ot.frIn', 'ot.frOut']);
global.applying = false;
global.user = { uid: 'google-user' };

eval(grab('norm'));
eval(grab('syncable'));
eval(grab('stamps'));
eval(grab('stamp'));
eval(grab('localKeys'));
eval(grab('parse'));
eval(grab('mergeVal'));
eval(grab('applyRemote'));

function reset(data) {
  for (const k of Object.keys(store)) delete store[k];
  Object.assign(store, data);
}
function friends() {
  return JSON.parse(store['ot.friends'] || '[]').map(x => x.id).sort();
}

(async () => {
  const localFriends = JSON.stringify([{ id: 'AAAAAA', name: 'Ana' }, { id: 'BBBBBB', name: 'Luis' }]);
  const cloudFriends = JSON.stringify([{ id: 'CCCCCC', name: 'Marta' }]);
  let fails = 0;
  const check = (ok, label, extra = '') => {
    if (ok) console.log('ok   merge', label, extra);
    else { fails++; console.log('FAIL merge', label, extra); }
  };

  reset({ 'ot.fid': 'LOCAL1', 'ot.friends': localFriends, 'ot.frPend': JSON.stringify(['DDDDDD']) });
  await applyRemote({ 'ot.fid': { v: 'CLOUD1', t: 9 }, 'ot.friends': { v: cloudFriends, t: 9 } }, true);
  check(store['ot.fid'] === 'LOCAL1', 'first keeps local fid', store['ot.fid']);
  check(friends().join() === 'AAAAAA,BBBBBB,CCCCCC', 'first unions friends', friends().join());

  reset({
    'ot.fid': 'LOCAL1',
    'ot.friends': localFriends,
    'ot.accUid': 'google-user',
    'ot.accT': JSON.stringify({ 'ot.friends': 1, 'ot.fid': 1 })
  });
  await applyRemote({ 'ot.fid': { v: 'CLOUD1', t: 50 }, 'ot.friends': { v: cloudFriends, t: 50 } }, false);
  check(store['ot.fid'] === 'CLOUD1', 'later sync can take cloud fid', store['ot.fid']);
  check(friends().join() === 'CCCCCC', 'later sync can take newer cloud friends', friends().join());

  reset({
    'ot.fid': 'LOCAL1',
    'ot.friends': localFriends,
    'ot.accUid': 'google-user',
    'ot.accT': JSON.stringify({ 'ot.friends': 1, 'ot.fid': 1 })
  });
  await applyRemote({ 'ot.fid': { v: 'CLOUD1', t: 50 }, 'ot.friends': { v: cloudFriends, t: 50 } }, true);
  check(store['ot.fid'] === 'LOCAL1', 'sign-in keeps fid even if accUid leftover', store['ot.fid']);
  check(friends().join() === 'AAAAAA,BBBBBB,CCCCCC', 'sign-in unions leftover friends', friends().join());

  const srcKeep = src.includes("sessionStorage.setItem('ot.accKeepFr','1')")
    && src.includes("keepLocalFriends&&(k==='ot.friends'||k==='ot.frPend'||k==='ot.fid')")
    && src.includes('linking=true');
  check(srcKeep, 'sign-in flags keep friends across reload');
  const srcGuest = src.includes('signInAnonymously')
    && src.includes('linkWithPopup')
    && src.includes('retireGuest')
    && src.includes('deleteUser')
    && src.includes('googleOn');
  check(srcGuest, 'guest accounts upgrade by linking or deleting the guest');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
