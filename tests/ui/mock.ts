/**
 * window.fin מדומה לבדיקות המסכים בדפדפן (בלי Electron). מצב ההתחלה נבחר בכתובת: ?state=first|locked|open.
 */
export const MOCK_JS = String.raw`(() => {
  const q = new URLSearchParams(location.search);
  const mode = q.get('state') || 'open';
  const st = { version: '0.1.0', locked: mode !== 'open', hasPin: mode !== 'first', helloEnabled: mode === 'locked', isWindows: true, lockMinutes: 10 };
  const steps = [
    ['pin','קוד כניסה','קוד של 6 ספרות', mode === 'first' ? 'todo' : 'done', false, 'security'],
    ['backup','תיקיית גיבוי','גיבוי יומי מוצפן לתיקייה ב-OneDrive','todo', false, 'backup'],
    ['recovery','קוד שחזור','לשמור במנהל הסיסמאות','todo', false, 'backup'],
    ['studio','חיבור לסטודיו','סיסמת חיבור אחת','todo', false, 'connections'],
    ['morning','מורנינג','מסמכים והוצאות','todo', true, 'connections'],
    ['banks','בנקים וכרטיסים','מסד וכרטיסי אשראי','todo', true, 'connections'],
  ].map(([id,label,line,status,soon,sub]) => ({ id, label, line, status, soon, go: { tab: 'settings', sub } }));
  const backup = { folder: 'C:\\Users\\user\\OneDrive\\גיבוי תוכנה טובה כספים', suggested: null, lastAt: '2026-12-17T05:00:00Z', lastOk: true, lastError: null,
    files: Array.from({ length: 8 }, (_, i) => ({ name: 'finance-2026-12-' + String(17 - i).padStart(2, '0') + '-0700.ttfin', at: '2026-12-' + String(17 - i).padStart(2, '0') + 'T05:00:00Z', size: 48000 })), recoveryPending: true };
  const sync = { lastAt: '2026-12-17T05:00:00Z', lastResult: 'ok', scheduled: true, scheduleError: null, restToday: null };
  const audit = Array.from({ length: 30 }, (_, i) => ({ id: 30 - i, at: '2026-12-17T0' + (i % 9) + ':00:00Z', action: ['כניסה','גיבוי','סנכרון','שינוי הגדרה'][i % 4], detail: 'פירוט קצר' }));
  const p = (v) => Promise.resolve(JSON.parse(JSON.stringify(v)));
  const lockers = [];
  window.fin = {
    app: { state: () => p(st), activity: () => {}, onLocked: (cb) => { lockers.push(cb); return () => {}; } },
    security: {
      unlockHello: () => { st.locked = false; return p(undefined); },
      unlockPin: () => { st.locked = false; return p(undefined); },
      lock: () => { st.locked = true; lockers.forEach((f) => f()); return p(undefined); },
      setPin: () => { st.hasPin = true; return p(undefined); }, setHello: (on) => { st.helloEnabled = on; return p(undefined); },
      setLockMinutes: () => p(undefined), audit: () => p(audit),
    },
    backup: { status: () => p(backup), chooseFolder: () => p(backup), useSuggested: () => p(backup), now: () => p(backup),
      revealRecovery: () => p('AB12-CD34-EF56-GH78-JK90-MN12-PQ34-RS56'), confirmRecovery: () => { backup.recoveryPending = false; return p(undefined); },
      restore: () => p(undefined), chooseRestoreFile: () => p(null) },
    setup: { steps: () => p(steps), done: () => p(undefined), later: (id) => { steps.find((s) => s.id === id).status = 'later'; return p(undefined); }, dismissed: () => p(false), dismiss: () => p(undefined) },
    sync: { status: () => p(sync), runNow: () => p(sync), reschedule: () => p(sync) },
    updates: { status: () => p({ version: '0.1.0', state: 'idle', checkedAt: '2026-12-17T07:00:00Z' }), check: () => p({ version: '0.1.0', state: 'idle' }), install: () => p(undefined), onStatus: () => () => {} },
    connections: { status: () => p({ studioToken: false }), setStudioToken: () => p(undefined), clearStudioToken: () => p(undefined) },
    attention: () => p([
      { id: 'backup-failed', tone: 'red', text: 'הגיבוי האחרון נכשל', count: 1, go: { tab: 'settings', sub: 'backup' }, action: 'לגיבוי' },
      { id: 'setup', tone: 'todo', text: 'נשאר להגדיר: תיקיית גיבוי, קוד שחזור, חיבור לסטודיו', count: 3, go: { tab: 'settings', sub: 'setup' }, action: 'להגדרה' },
    ]),
  };
})();`;
