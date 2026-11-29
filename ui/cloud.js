// ui/cloud.js：在 Claude 裡打開這個遊戲（artifact）時，把進度同步到「你自己的」Claude 帳號。
//
// 為什麼：localStorage 只存在這台裝置的瀏覽器裡。Claude 的 artifact 提供每個人私人的資料夾
// （data/users/<你的 id>/，連 artifact 的擁有者都看不到別人的），手機、平板、電腦登入同一個帳號，
// 打開同一個 artifact，進度就是同一份。
//
// 在 GitHub Pages 或 play.bat 打開時沒有 window.claude，這個檔案什麼都不做，遊戲照常用 localStorage。
// 原則：本機永遠先存（立刻、不怕斷線）；雲端是背景同步，失敗只顯示狀態，不影響遊戲。

import { mergeStates, sameProgress } from './storage.js';

const body = (s) => ({ lessons: s?.lessons ?? {}, practice: s?.practice ?? {}, lab: s?.lab ?? { found: [] } });

/**
 * @param state     遊戲的進度物件（原地更新，其他畫面拿著同一個參考）
 * @param save      存到本機 localStorage
 * @param onRemote  雲端帶來新進度時呼叫（重畫目前畫面、星星）
 * @param badge     顯示同步狀態的小字
 * @returns { push() } 每次本機存檔後呼叫，稍等一下再上傳（合併連續的變動）
 */
export async function setupCloud(state, { save, onRemote, badge }) {
  const claude = window.claude;
  if (!claude?.use) return null;
  let db = null, user = null, id = null;
  try { [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); } catch { return null; }
  if (!db || !user) return null;
  try { id = await user.id(); } catch { id = null; }
  if (!id) return null; // 沒登入：只存在這台裝置

  const show = (text, title = '') => {
    if (!badge) return;
    badge.textContent = text; badge.title = title; badge.classList.remove('hidden');
  };
  const ref = db.doc(`data/users/${id}/progress`);
  const pack = () => ({ v: 1, json: JSON.stringify(body(state)), savedAt: new Date().toISOString() });
  const unpack = (snap) => { try { return snap?.exists ? JSON.parse(snap.data().json) : null; } catch { return null; } };

  let lastSent = null, writing = false, again = false, timer = null, off = false;

  const absorb = (remote) => {
    if (!remote) return false;
    const merged = mergeStates(state, remote);
    if (sameProgress(merged, state)) return false;
    state.lessons = merged.lessons; state.practice = merged.practice; state.lab = merged.lab;
    save(); onRemote?.();
    return true;
  };

  async function upload() {
    if (off) return;
    if (lastSent && sameProgress(lastSent, state)) return; // 雲端已經是這一份
    const snapshot = JSON.parse(JSON.stringify(body(state)));
    if (writing) { again = true; return; } // 同一份文件一次只寫一筆
    writing = true;
    try {
      await ref.set(pack());
      lastSent = snapshot;
      show('☁ 已同步', '進度存在你的 Claude 帳號，其他裝置打開同一個 artifact 會看到同一份');
    } catch (e) {
      if (['invalid_argument', 'not_granted', 'revoked', 'capability_disabled', 'capability_removed'].includes(e?.code)) {
        off = true; show('進度只存在這台裝置', '這個身分不能把進度存到 Claude（例如只有檢視權限）');
      } else show('☁ 同步暫停，稍後再試', e?.message ?? '');
    } finally {
      writing = false;
      if (again) { again = false; push(); }
    }
  }
  function push() { if (off) return; clearTimeout(timer); timer = setTimeout(upload, 1500); }

  show('☁ 同步中…');
  // 其他裝置寫入時，這裡會收到（訂閱一次就好）。第一次回應就是雲端目前的進度。
  let first = true;
  const loading = setTimeout(() => show('☁ 暫時連不到，進度先存在這台裝置'), 10000);
  ref.onSnapshot((snap) => {
    if (!snap.metadata.fromCache) clearTimeout(loading);
    if (snap.metadata.hasPendingWrites) return; // 自己剛寫的，不用再合併
    const remote = unpack(snap);
    if (remote) lastSent = body(remote);
    absorb(remote);
    if (first && !snap.metadata.fromCache) { first = false; show('☁ 已同步'); push(); } // 本機有雲端沒有的進度 → 合併後上傳
  }, (e) => { clearTimeout(loading); show('☁ 同步暫停', e?.message ?? ''); });

  return { push };
}
