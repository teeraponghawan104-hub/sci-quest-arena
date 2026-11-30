/* Sci-Quest! — Student Mobile-First Controller (Kahoot! Edition) */
(() => {
  const qs = new URLSearchParams(location.search);
  const initRoom = (qs.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const brokerIdx = qs.has('b') ? (Number(qs.get('b')) || 0) : 0;
  let pendingCard = normCode(qs.get('card'));

  const $ = id => document.getElementById(id);
  const el = {
    loginView: $('loginView'),
    gameView: $('gameView'),
    loginModeBadge: $('loginModeBadge'),
    loginMuteBtn: $('loginMuteBtn'),
    gameMuteBtn: $('gameMuteBtn'),
    joinForm: $('joinForm'),
    joinRoomInput: $('joinRoomInput'),
    joinNameInput: $('joinNameInput'),
    avatarGrid: $('avatarGrid'),
    pickedAvPreview: $('pickedAvPreview'),
    hdrAvatar: $('hdrAvatar'),
    hdrName: $('hdrName'),
    hdrRank: $('hdrRank'),
    hdrRoom: $('hdrRoom'),
    hdrTimerBar: $('hdrTimerBar'),
    hdrTimerFill: $('hdrTimerFill'),
    hdrTimer: $('hdrTimer'),
    hdrScore: $('hdrScore'),
    playerConnDot: $('playerConnDot'),
    lineBanner: $('lineBanner'),
    openExtBrowserBtn: $('openExtBrowserBtn'),
    dismissLineBanner: $('dismissLineBanner'),
    buffPills: $('buffPills'),
    scanPanel: $('scanPanel'),
    questionPanel: $('questionPanel'),
    progressText: $('progressText'),
    openScannerBtn: $('openScannerBtn'),
    qrFileInput: $('qrFileInput'),
    scannerBox: $('scannerBox'),
    closeScannerBtn: $('closeScannerBtn'),
    cardCodeForm: $('cardCodeForm'),
    cardCodeInput: $('cardCodeInput'),
    allCardsGrid: $('allCardsGrid'),
    qHeader: $('qHeader'),
    qCodeBadge: $('qCodeBadge'),
    qLevelBadge: $('qLevelBadge'),
    qPointsBadge: $('qPointsBadge'),
    qFilmBadge: $('qFilmBadge'),
    qText: $('qText'),
    hintToggleBtn: $('hintToggleBtn'),
    hintBox: $('hintBox'),
    answerForm: $('answerForm'),
    answerInput: $('answerInput'),
    submitAnswerBtn: $('submitAnswerBtn'),
    gradeResult: $('gradeResult'),
    gradeTierLabel: $('gradeTierLabel'),
    gradePctText: $('gradePctText'),
    gradeBar: $('gradeBar'),
    gradeOutcomeBox: $('gradeOutcomeBox'),
    modelAnswerBox: $('modelAnswerBox'),
    modelAnswerText: $('modelAnswerText'),
    nextCardBtn: $('nextCardBtn'),
    itemDock: $('itemDock'),
    targetModal: $('targetModal'),
    targetModalTitle: $('targetModalTitle'),
    targetModalDesc: $('targetModalDesc'),
    targetSearchInput: $('targetSearchInput'),
    targetRandomBtn: $('targetRandomBtn'),
    targetList: $('targetList'),
    bonusOverlay: $('bonusOverlay'),
    bonusStepQ: $('bonusStepQ'),
    bonusStepBox: $('bonusStepBox'),
    bonusOverlayDurBadge: $('bonusOverlayDurBadge'),
    bonusOverlayFilm: $('bonusOverlayFilm'),
    bonusOverlayQ: $('bonusOverlayQ'),
    playerBonusRing: $('playerBonusRing'),
    playerBonusBar: $('playerBonusBar'),
    bonusNeedPct: $('bonusNeedPct'),
    bonusForm: $('bonusForm'),
    bonusInput: $('bonusInput'),
    bonusSubmitBtn: $('bonusSubmitBtn'),
    bonusGradeBox: $('bonusGradeBox'),
    bonusGradeLabel: $('bonusGradeLabel'),
    bonusGradePct: $('bonusGradePct'),
    bonusGradeBar: $('bonusGradeBar'),
    mysteryTitle: $('mysteryTitle'),
    mysteryBoxVisual: $('mysteryBoxVisual'),
    mysteryReward: $('mysteryReward'),
    rewardEmoji: $('rewardEmoji'),
    rewardName: $('rewardName'),
    rewardDesc: $('rewardDesc'),
    openMysteryBtn: $('openMysteryBtn'),
    closeMysteryBtn: $('closeMysteryBtn'),
    iceOverlay: $('iceOverlay'),
    frozenByText: $('frozenByText'),
    smashIceBtn: $('smashIceBtn'),
    iceLeftText: $('iceLeftText'),
    blindOverlay: $('blindOverlay'),
    blindedByText: $('blindedByText'),
    wipeBlindBtn: $('wipeBlindBtn'),
    blindLeftText: $('blindLeftText'),
    flipOverlay: $('flipOverlay'),
    flippedByText: $('flippedByText'),
    repairFlipBtn: $('repairFlipBtn'),
    flipLeftText: $('flipLeftText'),
    selfieOverlay: $('selfieOverlay'),
    selfieByText: $('selfieByText'),
    selfieStepCamera: $('selfieStepCamera'),
    selfieStepWaiting: $('selfieStepWaiting'),
    selfieVideo: $('selfieVideo'),
    selfiePreviewImg: $('selfiePreviewImg'),
    selfieCamFallbackMsg: $('selfieCamFallbackMsg'),
    selfieSnapControls: $('selfieSnapControls'),
    selfieSendControls: $('selfieSendControls'),
    snapSelfieBtn: $('snapSelfieBtn'),
    selfieNativeCamBtn: $('selfieNativeCamBtn'),
    selfieFileInput: $('selfieFileInput'),
    mockSelfieBtn: $('mockSelfieBtn'),
    retakeSelfieBtn: $('retakeSelfieBtn'),
    sendSelfieBtn: $('sendSelfieBtn'),
    selfieWaitingImg: $('selfieWaitingImg'),
    changeSelfieBtn: $('changeSelfieBtn'),
    stateOverlay: $('stateOverlay'),
    stateIcon: $('stateIcon'),
    stateTitle: $('stateTitle'),
    stateDesc: $('stateDesc'),
    stateExtra: $('stateExtra')
  };

  el.loginModeBadge.innerHTML = modeBadgeHtml();
  if (initRoom) el.joinRoomInput.value = initRoom;

  // แจ้งเตือนเมื่อเปิดผ่าน LINE / In-App Browser พร้อมปุ่มเปิดออก Safari/Chrome ใน 1 แตะ
  if (isInAppBrowser() && el.lineBanner && el.openExtBrowserBtn) {
    el.openExtBrowserBtn.href = withExternalBrowser(location.href);
    el.lineBanner.classList.remove('hidden');
    el.dismissLineBanner?.addEventListener('click', () => el.lineBanner.classList.add('hidden'));
  }

  function syncMute() {
    syncVolumeControls();
    const bBtn = $('gameBgmBtn');
    const vBtn = $('gameVoiceBtn');
    if (bBtn) bBtn.style.opacity = SFX.bgmOn && !SFX.muted ? '1' : '0.45';
    if (vBtn) vBtn.style.opacity = SFX.voiceOn && !SFX.muted ? '1' : '0.45';
  }
  syncMute();
  SFX.onChange(syncMute);
  SFX.startBgm('play');
  $('gameBgmBtn')?.addEventListener('click', () => { SFX.click(); SFX.toggleBgm(); syncMute(); });
  $('gameVoiceBtn')?.addEventListener('click', () => { SFX.click(); SFX.toggleVoice(); syncMute(); });

  let selectedAv = rand(AVATARS.length);
  let myCustomPhoto = (() => {
    try {
      const saved = localStorage.getItem('sqa_my_photo') || '';
      return saved.startsWith('data:image/') ? saved : '';
    } catch (e) { return ''; }
  })();

  function updatePhotoPickerUI() {
    const thumb = $('photoThumbBox');
    const st = $('photoStatusText');
    const clr = $('clearAvatarPhotoBtn');
    const cur = AVATARS[selectedAv] || AVATARS[0];
    if (thumb) {
      if (myCustomPhoto) {
        thumb.style.background = '#46178f';
        thumb.innerHTML = `<img src="${myCustomPhoto}" alt="Profile" class="w-full h-full object-cover" />`;
      } else {
        thumb.style.background = cur.bg;
        thumb.innerHTML = SQA_ART.avatarSvg(selectedAv, 38);
      }
    }
    if (st) st.textContent = myCustomPhoto ? 'ใช้รูปโปรไฟล์ของคุณแล้ว' : 'ใช้ตัวละครหรือใส่รูปตัวเองได้';
    if (clr) clr.classList.toggle('hidden', !myCustomPhoto);
    renderAvatarPicker();
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const side = Math.min(img.width, img.height);
          const sx = Math.round((img.width - side) / 2);
          const sy = Math.round((img.height - side) / 2);
          const canvas = document.createElement('canvas');
          canvas.width = 112;
          canvas.height = 112;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 112, 112);
          let out = canvas.toDataURL('image/jpeg', 0.72);
          if (out.length > 9000) out = canvas.toDataURL('image/jpeg', 0.52);
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderAvatarPicker() {
    const cur = AVATARS[selectedAv] || AVATARS[0];
    const thumb = $('photoThumbBox');
    if (thumb && !myCustomPhoto) {
      thumb.style.background = cur.bg;
      thumb.innerHTML = SQA_ART.avatarSvg(selectedAv, 38);
    }
    if (myCustomPhoto) {
      el.pickedAvPreview.innerHTML = `<span>รูปโปรไฟล์ของฉัน</span>`;
    } else {
      el.pickedAvPreview.innerHTML = `<span>ตัวละคร: ${esc(cur.name)}</span>`;
    }
    el.avatarGrid.innerHTML = AVATARS.map((a, i) => `
      <button type="button" data-av="${i}" title="${esc(a.name)}" class="av-btn ${!myCustomPhoto && i === selectedAv ? 'selected' : ''}" style="background:${a.bg}">
        ${SQA_ART.avatarSvg(i, 54)}
      </button>
    `).join('');
    el.avatarGrid.querySelectorAll('[data-av]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.click();
        selectedAv = Number(btn.dataset.av);
        if (myCustomPhoto) {
          myCustomPhoto = '';
          try { localStorage.removeItem('sqa_my_photo'); } catch (e) {}
          updatePhotoPickerUI();
        } else {
          renderAvatarPicker();
        }
        $('avatarGridWrap')?.classList.add('hidden');
        const tAvBtn = $('toggleAvatarGridBtn');
        if (tAvBtn) tAvBtn.textContent = 'เปลี่ยนตัว ▾';
      });
    });
  }
  updatePhotoPickerUI();

  $('toggleAvatarGridBtn')?.addEventListener('click', () => {
    SFX.click();
    const wrap = $('avatarGridWrap');
    const btn = $('toggleAvatarGridBtn');
    if (!wrap) return;
    const willOpen = wrap.classList.contains('hidden');
    wrap.classList.toggle('hidden', !willOpen);
    if (btn) btn.textContent = willOpen ? 'ซ่อนตัว ▴' : 'เปลี่ยนตัว ▾';
  });

  $('avatarPhotoInput')?.addEventListener('change', async ev => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressAvatarFile(file);
      myCustomPhoto = dataUrl;
      try { localStorage.setItem('sqa_my_photo', dataUrl); } catch (e) {}
      SFX.pop();
      updatePhotoPickerUI();
      toast(`${uiIconHtml('check', 16)}<span>ตั้งรูปโปรไฟล์ของคุณเรียบร้อยแล้ว!</span>`, 'success', 2200);
    } catch (e) {
      SFX.wrong();
      toast('ไม่สามารถอ่านไฟล์รูปนี้ได้ ลองเลือกรูปอื่นนะ', 'error');
    }
  });
  $('clearAvatarPhotoBtn')?.addEventListener('click', () => {
    SFX.click();
    myCustomPhoto = '';
    try { localStorage.removeItem('sqa_my_photo'); } catch (e) {}
    updatePhotoPickerUI();
  });

  // ตรวจคำหยาบ / 18+ แบบเรียลไทม์ขณะพิมพ์ชื่อเล่น
  el.joinNameInput?.addEventListener('input', () => {
    const errEl = $('joinNameError');
    if (!errEl || !window.NameFilter) return;
    const val = el.joinNameInput.value.trim();
    if (!val) { errEl.classList.add('hidden'); return; }
    const chk = NameFilter.check(val);
    if (!chk.ok) {
      errEl.textContent = chk.reason;
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }
  });

  let roomCode = initRoom;
  let myId = null;
  let joinedRoundId = 1;
  let myLastSnapshot = null;
  let lastHealAt = 0;

  let selectedJoinTeam = 'auto';
  let loginPeekRoom = null;
  let peekCode = '';
  let peekTimer = null;
  let restoringSession = false;
  let joiningSubmit = false;

  function renderLoginTeamPicker() {
    const sec = $('loginTeamSection');
    if (!sec) return;
    const badge = $('loginPickedTeamBadge');
    const soloNotice = $('loginTeamSoloNotice');
    const controls = $('loginTeamControls');
    const autoBtn = $('loginAutoTeamBtn');
    const hintEl = $('loginTeamLiveHint');
    const gridEl = $('loginTeamGrid');
    const previewEl = $('loginTeamMembersPreview');

    const toggleBtn = $('toggleLoginTeamGridBtn');
    if (loginPeekRoom && loginPeekRoom.teamMode === false) {
      if (controls) controls.classList.add('hidden');
      if (toggleBtn) toggleBtn.classList.add('hidden');
      if (soloNotice) soloNotice.classList.remove('hidden');
      if (badge) {
        badge.textContent = 'โหมดแข่งเดี่ยว';
        badge.style.background = '#333333';
      }
      return;
    }

    if (toggleBtn) toggleBtn.classList.remove('hidden');
    if (soloNotice) soloNotice.classList.add('hidden');

    const cap = Game.MAX_TEAM_SIZE || 5;
    const counts = loginPeekRoom ? Game.teamCounts(loginPeekRoom) : {};
    const savedSess = peekCode ? readPlayerSession(peekCode) : null;
    const mySavedTeam = (savedSess && savedSess.id && loginPeekRoom && loginPeekRoom.players && loginPeekRoom.players[savedSess.id])
      ? loginPeekRoom.players[savedSess.id].team : '';

    const pickedIsFull = !!(selectedJoinTeam !== 'auto' && loginPeekRoom && (counts[selectedJoinTeam] || 0) >= cap && mySavedTeam !== selectedJoinTeam);
    const isAuto = selectedJoinTeam === 'auto' || !TEAMS[selectedJoinTeam];
    if (badge) {
      if (isAuto) {
        badge.textContent = 'สุ่มทีมว่างอัตโนมัติ';
        badge.style.background = '#46178f';
      } else {
        const t = TEAMS[selectedJoinTeam];
        badge.textContent = pickedIsFull ? `${t.shape} ${t.name} (เต็ม ${cap}/${cap})` : `${t.shape} ${t.full}`;
        badge.style.background = pickedIsFull ? '#e21b3c' : t.color;
      }
    }

    if (autoBtn) {
      autoBtn.className = isAuto
        ? 'w-full py-1.5 px-2.5 rounded-[5px] font-display font-black text-xs border-2 border-[#1e1b2e] bg-[#1e1b2e] text-white flex items-center justify-between gap-2 shadow-[0_2px_0_rgba(0,0,0,0.25)]'
        : 'w-full py-1.5 px-2.5 rounded-[5px] font-display font-black text-xs border-2 border-neutral-300 bg-white text-[#333] flex items-center justify-between gap-2 hover:bg-neutral-100';
    }

    if (hintEl) {
      if (loginPeekRoom) {
        const totalP = Object.keys(loginPeekRoom.players || {}).length;
        hintEl.textContent = `ห้อง ${loginPeekRoom.code} • มีผู้เล่นแล้ว ${totalP}/125 คน`;
        hintEl.className = 'text-[10px] font-bold text-[#26890c] truncate mt-0.5';
      } else {
        hintEl.textContent = '25 ทีม • ทีมละ ≤5 คน (กดเลือกทีมได้)';
        hintEl.className = 'text-[10px] font-bold text-neutral-500 truncate mt-0.5';
      }
    }

    if (gridEl) {
      gridEl.innerHTML = TEAM_KEYS.map(k => {
        const t = TEAMS[k];
        const cnt = counts[k] || 0;
        const act = selectedJoinTeam === k;
        const full = !!(loginPeekRoom && cnt >= cap && mySavedTeam !== k);
        const cntLabel = full ? 'เต็ม' : (loginPeekRoom ? `${cnt}/${cap}` : `≤${cap}`);
        return `<button type="button" data-join-team="${k}" ${full ? 'disabled title="ทีมนี้เต็ม 5/5 คนแล้ว"' : `title="${esc(t.full)}"`} class="py-1 px-0.5 rounded-[5px] font-display font-black text-[11px] leading-tight text-white transition flex flex-col items-center justify-center ${act ? 'ring-3 ring-[#1e1b2e] scale-[1.03]' : (full ? 'opacity-35 cursor-not-allowed' : 'opacity-90 hover:opacity-100')}" style="background:${t.color};box-shadow:0 2px 0 ${t.dark}"><span>${t.shape} ${t.num}${act ? ' ✓' : ''}</span><span class="text-[9px] font-bold opacity-95">${cntLabel}</span></button>`;
      }).join('');
    }

    if (previewEl) {
      if (!isAuto) {
        const t = TEAMS[selectedJoinTeam];
        if (loginPeekRoom) {
          const mates = Object.values(loginPeekRoom.players || {}).filter(p => p.team === selectedJoinTeam);
          previewEl.textContent = mates.length
            ? `${t.full} (${mates.length}/${cap}): ${mates.map(m => m.name).join(' • ')}`
            : `${t.full} (0/${cap}): ยังไม่มีสมาชิก — ประเดิมคนแรกเลย!`;
        } else {
          previewEl.textContent = `เลือก ${t.full} ไว้แล้ว — จะเข้าทีมนี้ทันทีเมื่อกด OK, go!`;
        }
      } else {
        previewEl.textContent = 'ระบบจะจัดเข้าทีมที่ยังว่าง (≤5 คน) อัตโนมัติ หรือแตะเลขทีม 1–25 เพื่อเลือกเอง';
      }
    }
  }

  function scheduleLoginRoomPeek(delayMs = 280) {
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => { peekLoginRoom(); }, delayMs);
  }

  async function peekLoginRoom() {
    if (myId || restoringSession || joiningSubmit) return;
    const cleanCode = (el.joinRoomInput?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4) {
      if (peekCode && !myId) {
        Sync.disconnect();
        peekCode = '';
        loginPeekRoom = null;
      }
      renderLoginTeamPicker();
      return;
    }
    if (peekCode === cleanCode && Sync.code === cleanCode && Sync.room) {
      loginPeekRoom = (Sync.room.hostUpdatedAt > 0 || Object.keys(Sync.room.players || {}).length > 0) ? Sync.room : null;
      renderLoginTeamPicker();
      return;
    }
    peekCode = cleanCode;
    loginPeekRoom = null;
    renderLoginTeamPicker();
    try {
      const ok = await Sync.exists(cleanCode);
      if (!ok || myId || restoringSession || joiningSubmit || peekCode !== cleanCode) return;
      await Sync.connect(cleanCode, r => {
        if (myId || restoringSession || joiningSubmit || peekCode !== cleanCode) return;
        loginPeekRoom = (r && (r.hostUpdatedAt > 0 || Object.keys(r.players || {}).length > 0)) ? r : null;
        renderLoginTeamPicker();
      }, { isHost: false, brokerIdx });
      if (!myId && !restoringSession && !joiningSubmit && peekCode === cleanCode && Sync.room && (Sync.room.hostUpdatedAt > 0 || Object.keys(Sync.room.players || {}).length > 0)) {
        loginPeekRoom = Sync.room;
        renderLoginTeamPicker();
      }
    } catch (e) {}
  }

  el.joinRoomInput?.addEventListener('input', () => scheduleLoginRoomPeek(300));

  let playerMatchRemMs = 0;
  let playerMatchLastTickAt = 0;
  let playerMatchTotalSec = 0;
  let playerTimerEpoch = 0;
  let playerMatchSyncedOnce = false;

  let playerBonusDurMs = 20000;
  let playerBonusRemMs = 0;
  let playerBonusLastTickAt = 0;
  let bonusExpiredLocal = false;

  let playerFeverId = '';
  let playerFeverRemMs = 0;
  let playerFeverLastTickAt = 0;
  let lastReactAt = 0;
  let prevHostRev = null;
  let prevItemTotal = null;
  const seenPlayerFeedIds = new Set();
  let playerFeedInit = false;

  function sendQuickReaction(kind) {
    const now = Date.now();
    if (now - lastReactAt < 1800) return;
    lastReactAt = now;
    const me = Sync.room && Sync.room.players[myId];
    SFX.pop();
    Sync.sendReaction(kind, me ? me.name : '');
    const map = { fire: 'reactFire', laugh: 'reactLaugh', clap: 'reactClap', shock: 'reactShock' };
    toast(`${heroIconHtml(map[kind] || 'reactFire', 22)}<span>ส่งเสียงเชียร์ขึ้นจอใหญ่ครูแล้ว!</span>`, 'info', 1400);
  }
  async function switchMyTeam(tKey) {
    const room = Sync.room;
    const me = room && room.players && room.players[myId];
    if (!room || !me || !room.teamMode || !TEAMS[tKey]) return;
    if (me.team === tKey) return;
    const startedScoring = (me.score || 0) > 0 || (me.answeredCount || 0) > 0 || Object.keys(me.answered || {}).length > 0;
    if (room.status !== 'lobby' && startedScoring) {
      SFX.wrong();
      toast('คุณเริ่มทำคะแนนให้ทีมแล้ว ไม่สามารถย้ายทีมกลางคันได้ (แจ้งครูเพื่อย้ายให้ได้ครับ)', 'warn', 3200);
      return;
    }
    let res = null;
    await Sync.transact(r => {
      if (!r || !r.teamMode) return undefined;
      res = Game.setPlayerTeam(r, myId, tKey, false);
      if (!res || !res.ok) return undefined;
      return r;
    });
    if (!res || !res.ok) {
      SFX.wrong();
      toast(`${TEAMS[tKey].name} เต็มครบ 5/5 คนแล้ว! กรุณาเลือกทีมอื่นนะ`, 'error', 2800);
      renderPlayerTeamModal();
      return;
    }
    SFX.pop();
    const counts = Game.teamCounts(Sync.room);
    toast(`ย้ายเข้า ${TEAMS[tKey].name} (${counts[tKey] || 1}/${Game.MAX_TEAM_SIZE || 5} คน) เรียบร้อย!`, 'success', 1800);
    $('playerTeamModal')?.classList.add('hidden');
  }

  function renderTeamSelectorButtons(room, me) {
    const counts = Game.teamCounts(room);
    const cap = Game.MAX_TEAM_SIZE || 5;
    return TEAM_KEYS.map(k => {
      const t = TEAMS[k];
      const act = me.team === k;
      const cnt = counts[k] || 0;
      const full = !act && cnt >= cap;
      return `<button type="button" data-switch-team="${k}" ${full ? 'disabled title="ทีมนี้เต็ม 5/5 คนแล้ว"' : `title="${esc(t.full)}"`} class="py-1.5 px-1 rounded-[5px] font-display font-black text-[11px] leading-tight text-white transition flex flex-col items-center justify-center ${act ? 'ring-4 ring-[#1e1b2e] scale-[1.03]' : (full ? 'opacity-35 cursor-not-allowed' : 'opacity-85 hover:opacity-100')}" style="background:${t.color};box-shadow:0 2px 0 ${t.dark}"><span>${t.shape} ${t.num}${act ? ' ✓' : ''}</span><span class="text-[9px] font-bold opacity-90">${full ? 'เต็ม' : `${cnt}/${cap}`}</span></button>`;
    }).join('');
  }

  function renderPlayerTeamModal() {
    const modal = $('playerTeamModal');
    if (!modal || modal.classList.contains('hidden') || !Sync.room || !myId) return;
    const room = Sync.room;
    const me = room.players && room.players[myId];
    if (!room.teamMode || !me) {
      modal.classList.add('hidden');
      return;
    }
    const curTeam = TEAMS[me.team];
    const mates = me.team ? Object.values(room.players || {}).filter(p => p.team === me.team) : [];
    const startedScoring = (me.score || 0) > 0 || (me.answeredCount || 0) > 0 || Object.keys(me.answered || {}).length > 0;
    const canSwitch = room.status === 'lobby' || !startedScoring;
    const rosterEl = $('playerTeamRoster');
    if (rosterEl) {
      const statusHint = canSwitch
        ? '<div class="mt-1.5 text-[11px] font-extrabold text-[#26890c]">แตะเลือกทีม 1–25 ที่ยังไม่เต็ม (≤5 คน) เพื่อย้ายทีมได้ทันที!</div>'
        : '<div class="mt-1.5 text-[11px] font-extrabold text-[#b45309]">คุณเริ่มทำคะแนนให้ทีมแล้ว จึงล็อกการย้ายทีมเอง (แจ้งครูเพื่อย้ายให้ได้)</div>';
      rosterEl.innerHTML = curTeam
        ? `<div class="flex items-center justify-between gap-2 mb-1"><span class="font-display font-black text-sm" style="color:${curTeam.color}">${curTeam.shape} ${esc(curTeam.full)}</span><span class="px-2 py-0.5 rounded bg-white border text-[11px] font-black">${mates.length}/${Game.MAX_TEAM_SIZE || 5} คน</span></div>
           <div class="text-[11px] text-neutral-600">สมาชิก: ${mates.map(m => esc(m.name)).join(' • ') || '-'}</div>${statusHint}`
        : 'กำลังจัดสรรทีม...';
    }
    const gridEl = $('playerTeamGrid');
    if (gridEl) gridEl.innerHTML = renderTeamSelectorButtons(room, me);
  }

  function openPlayerTeamModal() {
    if (!Sync.room || !Sync.room.teamMode || !myId) return;
    SFX.pop();
    $('playerTeamModal')?.classList.remove('hidden');
    renderPlayerTeamModal();
  }

  $('hdrTeamPill')?.addEventListener('click', openPlayerTeamModal);
  $('closePlayerTeamModal')?.addEventListener('click', () => { SFX.click(); $('playerTeamModal')?.classList.add('hidden'); });
  $('playerTeamModal')?.addEventListener('click', e => { if (e.target === $('playerTeamModal')) $('playerTeamModal')?.classList.add('hidden'); });

  $('toggleLoginTeamGridBtn')?.addEventListener('click', () => {
    SFX.click();
    const ctrl = $('loginTeamControls');
    const btn = $('toggleLoginTeamGridBtn');
    if (!ctrl) return;
    const willOpen = ctrl.classList.contains('hidden');
    ctrl.classList.toggle('hidden', !willOpen);
    if (btn) btn.textContent = willOpen ? 'ซ่อนตาราง ▴' : 'เลือกทีม ▾';
  });

  $('playerAudioMenuBtn')?.addEventListener('click', e => {
    e.stopPropagation();
    SFX.click();
    $('playerAudioBar')?.classList.toggle('hidden');
  });

  document.addEventListener('click', e => {
    const aBar = $('playerAudioBar');
    const aBtn = $('playerAudioMenuBtn');
    if (aBar && !aBar.classList.contains('hidden') && !aBar.contains(e.target) && (!aBtn || !aBtn.contains(e.target))) {
      aBar.classList.add('hidden');
    }
    const jBtn = e.target && e.target.closest ? e.target.closest('[data-join-team]') : null;
    if (jBtn && !jBtn.disabled) {
      SFX.click();
      const k = jBtn.dataset.joinTeam;
      selectedJoinTeam = (k === 'auto' || TEAMS[k]) ? k : 'auto';
      renderLoginTeamPicker();
      $('loginTeamControls')?.classList.add('hidden');
      const tBtn2 = $('toggleLoginTeamGridBtn');
      if (tBtn2) tBtn2.textContent = 'เลือกทีม ▾';
      return;
    }
    const openTeamBtn = e.target && e.target.closest ? e.target.closest('[data-open-team-modal]') : null;
    if (openTeamBtn) {
      openPlayerTeamModal();
      return;
    }
    const btn = e.target && e.target.closest ? e.target.closest('[data-react]') : null;
    if (btn) { sendQuickReaction(btn.dataset.react); return; }
    const tBtn = e.target && e.target.closest ? e.target.closest('[data-switch-team]') : null;
    if (tBtn && myId && Sync.room && Sync.room.teamMode) {
      switchMyTeam(tBtn.dataset.switchTeam);
    }
  });

  let prevScore = null;
  let prevDisplayScore = null;
  let prevShields = null;
  let lastStateOverlaySig = '';
  let lastBuffSig = '';
  let lastMatchTimerSig = '';
  let lastFeverTimerSig = '';
  let lastBossTimerSig = '';
  let prevZappedAt = 0;
  let prevTeam = '';
  let bossCounterLocalUntil = 0;
  let wasPhotoBlocked = false;
  let wasFrozen = false;
  let iceHits = 0;
  let wasBlinded = false;
  let blindWipes = 0;
  let wasFlipped = false;
  let flipRepairs = 0;
  let wasSelfieLocked = false;
  let prevSelfieStatus = '';
  let selfieStream = null;
  let snappedSelfieDataUrl = '';
  let localSubmittedSelfieUrl = '';
  let lastRenderedCardsKey = '';
  let lastRenderedDockKey = '';
  let activeAttackKind = null;
  let currentQ = null;
  let activeBonusId = null;
  let mysteryItemPending = null;
  let mysteryOpen = false;
  let qrScanner = null;

  /* ---------- รหัสเครื่องถาวร + ระบบฝัง Session กลับเข้าเกมเดิมเสมอตราบใดที่ยังไม่จบเกม ---------- */
  function readCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  function writeCookie(name, val, hours = 12) {
    try {
      const exp = new Date(Date.now() + hours * 3600 * 1000).toUTCString();
      document.cookie = `${name}=${encodeURIComponent(val)}; expires=${exp}; path=/; SameSite=Lax`;
    } catch (e) {}
  }
  function clearCookie(name) {
    try { document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`; } catch (e) {}
  }
  function getDeviceId() {
    try {
      let id = localStorage.getItem('sqa_device_id') || readCookie('sqa_device_id');
      if (!id) {
        id = 'dev_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      }
      localStorage.setItem('sqa_device_id', id);
      writeCookie('sqa_device_id', id, 24 * 365);
      return id;
    } catch (e) {
      return 'dev_' + uid();
    }
  }
  const myDeviceId = getDeviceId();

  let lastSavedKey = '';
  function savePlayerSession(code, pid, roundId, snapshot, force = false) {
    if (!code || !pid) return;
    const key = `${code}|${pid}|${roundId}|${snapshot ? (snapshot.rev || 0) : 0}|${snapshot ? (snapshot.score || 0) : 0}|${snapshot ? (snapshot.updatedAt || 0) : 0}`;
    if (!force && key === lastSavedKey) return;
    lastSavedKey = key;
    const rec = {
      code, id: pid, deviceId: myDeviceId, roundId: roundId || 1,
      brokerIdx: brokerIdx || 0,
      snapshot: snapshot || null, savedAt: Date.now()
    };
    try {
      localStorage.setItem('sqa_session_' + code, JSON.stringify(rec));
      localStorage.setItem('sqa_active_session', JSON.stringify(rec));
      writeCookie('sqa_active_sess', JSON.stringify({
        code, id: pid, roundId: roundId || 1, brokerIdx: brokerIdx || 0,
        name: snapshot ? snapshot.name : '', avatar: snapshot ? snapshot.avatar : 0, savedAt: rec.savedAt
      }), 12);
    } catch (e) {}
  }
  function handleSelfieResend() {
    if (!myId) return;
    const photo = localSubmittedSelfieUrl || (() => {
      try { return sessionStorage.getItem(`sqa_selfie_buf_${roomCode}_${myId}`) || ''; } catch (e) { return ''; }
    })();
    if (photo && Sync.room && Sync.room.players[myId] && Sync.room.players[myId].selfieLocked && Sync.room.players[myId].selfieStatus === 'pending_review') {
      Sync.sendSelfie(myId, photo);
    }
  }
  function handleAvatarResend() {
    if (!myId || !myCustomPhoto) return;
    if (Sync.room && Sync.room.players[myId] && Sync.room.players[myId].photoBlocked) return;
    SQA_PHOTOS.set(myId, myCustomPhoto);
    Sync.sendAvatar(myId, myCustomPhoto);
  }
  function handleKickedByHost() {
    if (!myId) return;
    SFX.wrong();
    leaveRoomToLogin('ครูนำคุณออกจากห้องแข่งขันนี้แล้ว', false);
  }
  function readPlayerSession(code) {
    try {
      if (code) {
        const raw = localStorage.getItem('sqa_session_' + code);
        if (raw) return JSON.parse(raw);
      }
      const actRaw = localStorage.getItem('sqa_active_session');
      if (actRaw) {
        const act = JSON.parse(actRaw);
        if (act && act.code && (!code || act.code === code)) return act;
      }
      const ckRaw = readCookie('sqa_active_sess');
      if (ckRaw) {
        const ck = JSON.parse(ckRaw);
        if (ck && ck.code && (!code || ck.code === code)) return ck;
      }
      if (code) {
        const old = sessionStorage.getItem('sqa_pid_' + code);
        if (old) return { code, id: old, roundId: 1, snapshot: null };
      }
    } catch (e) {}
    return null;
  }
  function clearPlayerSession(code, clearRoomRecord = true) {
    try {
      if (clearRoomRecord && code) {
        localStorage.removeItem('sqa_session_' + code);
        sessionStorage.removeItem('sqa_pid_' + code);
      }
      const actRaw = localStorage.getItem('sqa_active_session');
      if (actRaw) {
        const act = JSON.parse(actRaw);
        if (!code || !act || act.code === code) {
          localStorage.removeItem('sqa_active_session');
        }
      }
      clearCookie('sqa_active_sess');
    } catch (e) {}
  }

  function onPlayerConn(st) {
    if (el.playerConnDot) {
      el.playerConnDot.className = st === 'connected'
        ? 'conn-dot conn-ok'
        : (st === 'reconnecting' ? 'conn-dot conn-wait' : 'conn-dot conn-off');
    }
    if (st === 'connected' && myId) {
      Sync.setPlayerId(myId);
      handleSelfieResend();
      handleAvatarResend();
    }
  }

  function showView(view) {
    el.loginView.classList.toggle('hidden', view !== 'login');
    el.gameView.classList.toggle('hidden', view !== 'game');
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function leaveRoomToLogin(notice = '', keepRoomSession = false) {
    stopScanner();
    stopSelfieCamera();
    SFX.startBgm('play');
    clearPlayerSession(roomCode, !keepRoomSession);
    Sync.disconnect();
    myId = null;
    myLastSnapshot = null;
    joinedRoundId = 1;
    prevScore = null;
    prevDisplayScore = null;
    prevShields = null;
    lastStateOverlaySig = '';
    lastBuffSig = '';
    lastMatchTimerSig = '';
    lastFeverTimerSig = '';
    lastBossTimerSig = '';
    prevHostRev = null;
    prevItemTotal = null;
    seenPlayerFeedIds.clear();
    playerFeedInit = false;
    prevZappedAt = 0;
    prevTeam = '';
    wasFrozen = false;
    wasBlinded = false;
    wasFlipped = false;
    wasSelfieLocked = false;
    wasPhotoBlocked = false;
    prevSelfieStatus = '';
    localSubmittedSelfieUrl = '';
    lastRenderedCardsKey = '';
    lastRenderedDockKey = '';
    currentQ = null;
    activeBonusId = null;
    bonusExpiredLocal = false;
    el.iceOverlay.classList.add('hidden');
    el.blindOverlay.classList.add('hidden');
    el.flipOverlay.classList.add('hidden');
    el.selfieOverlay.classList.add('hidden');
    el.gameView.classList.remove('flipped-screen');
    $('playerBossCard')?.classList.remove('flipped-screen');
    $('bossOverlay')?.classList.add('hidden');
    $('playerBossBanner')?.classList.add('hidden');
    el.bonusOverlay.classList.add('hidden');
    $('playerTeamModal')?.classList.add('hidden');
    const hdrTeamPill = $('hdrTeamPill');
    if (hdrTeamPill) { hdrTeamPill.dataset.t = ''; hdrTeamPill.innerHTML = ''; }
    const gameTeamCard = $('gameTeamCard');
    if (gameTeamCard) { gameTeamCard.classList.add('hidden'); gameTeamCard.dataset.sig = ''; gameTeamCard.innerHTML = ''; }
    el.stateOverlay.classList.add('hidden');
    el.questionPanel.classList.add('hidden');
    el.scanPanel.classList.remove('hidden');
    el.hdrTimerBar?.classList.add('hidden');
    $('playerFeverBar')?.classList.add('hidden');
    playerFeverId = '';
    playerFeverRemMs = 0;
    playerMatchSyncedOnce = false;
    playerTimerEpoch = 0;
    peekCode = '';
    loginPeekRoom = null;
    showView('login');
    renderLoginTeamPicker();
    scheduleLoginRoomPeek(120);
    if (notice) toast(notice, 'info', 3400);
  }

  function pinRoomInUrl(code, bIdx = 0) {
    try {
      const u = new URL(location.href);
      u.searchParams.set('room', code);
      u.searchParams.delete('card');
      u.searchParams.delete('openExternalBrowser');
      if (bIdx > 0) u.searchParams.set('b', String(bIdx));
      history.replaceState(null, '', u.pathname + u.search);
    } catch (e) {}
  }

  async function tryRestoreSession() {
    // อ่าน Session ทั้งกรณีมี ?room=XXXX และกรณีเปิดหน้า player.html เปล่าๆ (ฝังติดเครื่องจนกว่าเกมจะจบ!)
    const saved = readPlayerSession(initRoom || '');
    if (!saved || !saved.id) return;
    const targetCode = initRoom || saved.code;
    if (!targetCode) return;
    if (saved.savedAt && Date.now() - saved.savedAt > 12 * 3600 * 1000) {
      clearPlayerSession(targetCode, true);
      return;
    }
    const useBroker = qs.has('b') ? brokerIdx : (Number(saved.brokerIdx || 0) || 0);
    restoringSession = true;
    try {
      const ok = await Sync.exists(targetCode);
      if (!ok) return;
      roomCode = targetCode;
      el.joinRoomInput.value = targetCode;
      await Sync.connect(roomCode, onRoomUpdate, {
        isHost: false,
        brokerIdx: useBroker,
        playerId: saved.id,
        onConn: onPlayerConn,
        onSelfieRequest: handleSelfieResend,
        onAvatarRequest: handleAvatarResend,
        onKicked: handleKickedByHost
      });
      const r = Sync.room;
      // หากถูกครูเตะออกจากห้องในรอบนี้ หรือเกมจบ/เริ่มรอบใหม่ -> ล้าง Session ทันที!
      if (r && ((r.kicked && r.kicked[saved.id]) || r.status === 'ended' || (r.roundId || 1) > (saved.roundId || 1))) {
        leaveRoomToLogin();
        return;
      }
      if (r && r.players[saved.id]) {
        myId = saved.id;
        Sync.setPlayerId(myId);
        joinedRoundId = r.roundId || saved.roundId || 1;
        // ผสานประวัติการ์ดที่ตอบแล้วจาก Snapshot ในเครื่องคืนเข้าตัวละคร (กันตอบซ้ำหลังปิดแอป/เปิดใหม่!)
        if (saved.snapshot && saved.snapshot.answered) {
          r.players[saved.id].answered = Object.assign({}, saved.snapshot.answered, r.players[saved.id].answered || {});
          r.players[saved.id].answeredCount = Math.max(
            Number(r.players[saved.id].answeredCount || 0),
            Object.keys(r.players[saved.id].answered).length
          );
        }
        myLastSnapshot = JSON.parse(JSON.stringify(r.players[saved.id]));
        savePlayerSession(roomCode, myId, joinedRoundId, myLastSnapshot, true);
        if (myCustomPhoto) {
          SQA_PHOTOS.set(myId, myCustomPhoto);
          Sync.sendAvatar(myId, myCustomPhoto);
        }
        pinRoomInUrl(roomCode, useBroker);
        showView('game');
        applyPlayerRoomRender(r);
        SFX.announce('reconnect');
        toast(`${uiIconHtml('check', 16)}<span>กลับเข้าเกมเดิมอัตโนมัติ! กู้คืนคะแนนและไอเทมครบถ้วน</span>`, 'success', 2600);
      } else if (saved.snapshot) {
        // กู้คืนผู้เล่นกลับเข้าห้องเดิมอัตโนมัติ 100% (กรณีปัดปิดแอป / หลุดเน็ต / สลับเบราว์เซอร์)
        const restored = Object.assign({}, saved.snapshot, {
          hasPhoto: !!myCustomPhoto || !!saved.snapshot.hasPhoto,
          deviceId: myDeviceId,
          roundId: (r && r.roundId) || saved.roundId || 1,
          rev: (saved.snapshot.rev || 0) + 1,
          updatedAt: Math.max((saved.snapshot.updatedAt || 0) + 1, Date.now())
        });
        await Sync.transact(room => {
          const base = room || Sync.defaultRoom(roomCode);
          if (!base.players[saved.id]) base.players[saved.id] = restored;
          return base;
        });
        myId = saved.id;
        Sync.setPlayerId(myId);
        joinedRoundId = (Sync.room && Sync.room.roundId) || 1;
        myLastSnapshot = restored;
        if (myCustomPhoto) {
          SQA_PHOTOS.set(myId, myCustomPhoto);
          Sync.sendAvatar(myId, myCustomPhoto);
        }
        pinRoomInUrl(roomCode, useBroker);
        showView('game');
        applyPlayerRoomRender(Sync.room);
        SFX.announce('reconnect');
        toast(`${uiIconHtml('check', 16)}<span>กลับเข้าเกมเดิมอัตโนมัติ! แต้มและไอเทมยังอยู่ครบ!</span>`, 'success', 2600);
      } else {
        // ไม่ลบ session ทิ้งหากแค่เน็ตสะดุด ให้พรีฟิลรหัสห้องกับชื่อไว้เพื่อให้กดเข้าต่อได้ทันที
        if (saved.name) el.joinNameInput.value = saved.name;
      }
    } catch (e) {
      // ห้ามลบ session ทิ้งเมื่อเน็ตสะดุดชั่วคราว! ให้ผู้ใช้รีเฟรชหรือกดเข้าใหม่ได้เสมอ
      toast('สัญญาณเน็ตสะดุดชั่วคราว กดรีเฟรชหรือกด OK, go! เพื่อกลับเข้าเกมเดิมได้ทันที', 'warn', 3500);
    } finally {
      restoringSession = false;
    }
  }

  el.joinForm.addEventListener('submit', async e => {
    e.preventDefault();
    const code = el.joinRoomInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const name = el.joinNameInput.value.trim();
    if (!code || !name) {
      SFX.wrong();
      toast('กรุณากรอก Game PIN และชื่อเล่น', 'error');
      return;
    }

    // ตรวจเซ็นเซอร์ชื่อ 18+ / คำไม่เหมาะสมก่อนเข้าห้องทุกครั้ง!
    if (window.NameFilter) {
      const chk = NameFilter.check(name);
      const errEl = $('joinNameError');
      if (!chk.ok) {
        SFX.wrong();
        SFX.announce('badName');
        bump(el.joinNameInput, 'shake');
        if (errEl) { errEl.textContent = chk.reason; errEl.classList.remove('hidden'); }
        toast(chk.reason, 'error', 3600);
        return;
      }
      if (errEl) errEl.classList.add('hidden');
    }

    const btn = $('joinSubmitBtn');
    btn.disabled = true;
    joiningSubmit = true;
    clearTimeout(peekTimer);
    peekCode = '';
    try {
      const exists = await Sync.exists(code);
      if (!exists) {
        SFX.wrong();
        bump(el.joinForm, 'shake');
        toast(`ไม่พบ Game PIN "${code}" กรุณาเช็กรหัสบนจอครู`, 'error', 3200);
        return;
      }

      // เช็กว่าเครื่องนี้เคยเข้าห้องนี้ไว้ในรอบที่ยังไม่จบหรือไม่ -> ถ้าใช่ ดึงตัวเดิมกลับมา (แต้มไม่หาย!)
      const existingSaved = readPlayerSession(code);
      const reclaimId = (existingSaved && existingSaved.id && existingSaved.code === code) ? existingSaved.id : '';
      const targetPid = reclaimId || ('p_' + uid());

      roomCode = code;
      myId = null;
      await Sync.connect(code, onRoomUpdate, {
        isHost: false,
        brokerIdx,
        playerId: targetPid,
        onConn: onPlayerConn,
        onSelfieRequest: handleSelfieResend,
        onAvatarRequest: handleAvatarResend,
        onKicked: handleKickedByHost
      });

      let finalPid = targetPid;
      let reclaimed = false;
      let roomFullAbort = false;
      let chosenTeamFull = '';
      await Sync.transact(room => {
        const base = room || Sync.defaultRoom(code);
        const curRound = base.roundId || 1;
        const wasKickedOld = !!(reclaimId && base.kicked && base.kicked[reclaimId]);
        const wantTeam = (base.teamMode && selectedJoinTeam !== 'auto' && TEAMS[selectedJoinTeam]) ? selectedJoinTeam : '';
        // 1) ถ้าตัวเดิมยังอยู่ในห้อง (และเกมยังไม่จบ + รอบเดิม + ไม่ถูกเตะ) -> กู้คืนตัวเดิม!
        if (reclaimId && !wasKickedOld && base.status !== 'ended' && base.players[reclaimId] && (existingSaved.roundId || 1) === curRound) {
          const ex = base.players[reclaimId];
          ex.name = name;
          ex.avatar = selectedAv;
          if (!ex.photoBlocked) ex.hasPhoto = !!myCustomPhoto;
          const exStarted = (ex.score || 0) > 0 || (ex.answeredCount || 0) > 0 || Object.keys(ex.answered || {}).length > 0;
          if (base.teamMode) {
            if (wantTeam && (base.status === 'lobby' || !exStarted)) {
              if (ex.team !== wantTeam && Game.isTeamFull(base, wantTeam, reclaimId)) {
                chosenTeamFull = wantTeam;
                return undefined;
              }
              ex.team = wantTeam;
            } else if (!ex.team || !TEAMS[ex.team] || Game.isTeamFull(base, ex.team, reclaimId)) {
              ex.team = Game.pickBalancedTeam(base, reclaimId);
            }
          }
          ex.deviceId = myDeviceId;
          if (existingSaved.snapshot && existingSaved.snapshot.answered) {
            ex.answered = Object.assign({}, existingSaved.snapshot.answered, ex.answered || {});
            ex.answeredCount = Math.max(Number(ex.answeredCount || 0), Object.keys(ex.answered).length);
          }
          Game.touch(ex, false);
          finalPid = reclaimId;
          reclaimed = true;
          return base;
        }
        // 2) ถ้ามี snapshot เดิมในเครื่องรอบเดียวกันที่ยังไม่จบ (และไม่ถูกเตะ) -> กู้คืนคะแนนเดิมกลับเข้าห้อง!
        if (reclaimId && !wasKickedOld && base.status !== 'ended' && existingSaved.snapshot && (existingSaved.roundId || 1) === curRound) {
          const prevT = existingSaved.snapshot.team || '';
          const snapStarted = (existingSaved.snapshot.score || 0) > 0 || (existingSaved.snapshot.answeredCount || 0) > 0 || Object.keys(existingSaved.snapshot.answered || {}).length > 0;
          let safeTeam = prevT;
          if (base.teamMode) {
            if (wantTeam && (base.status === 'lobby' || !snapStarted)) {
              if (Game.isTeamFull(base, wantTeam, reclaimId)) {
                chosenTeamFull = wantTeam;
                return undefined;
              }
              safeTeam = wantTeam;
            } else {
              safeTeam = (prevT && TEAMS[prevT] && !Game.isTeamFull(base, prevT, reclaimId)) ? prevT : Game.pickBalancedTeam(base, reclaimId);
            }
          }
          if (base.teamMode && !safeTeam) {
            roomFullAbort = true;
            return undefined;
          }
          const rest = Object.assign({}, existingSaved.snapshot, {
            name, avatar: selectedAv,
            hasPhoto: existingSaved.snapshot.photoBlocked ? false : !!myCustomPhoto,
            team: safeTeam,
            deviceId: myDeviceId,
            roundId: curRound,
            rev: (existingSaved.snapshot.rev || 0) + 1,
            updatedAt: Math.max((existingSaved.snapshot.updatedAt || 0) + 1, Date.now())
          });
          base.players[reclaimId] = rest;
          finalPid = reclaimId;
          reclaimed = true;
          return base;
        }
        // 3) ผู้เล่นใหม่ (หรือเริ่มรอบใหม่แล้ว)
        let assignedTeam = '';
        if (base.teamMode) {
          if (wantTeam) {
            if (Game.isTeamFull(base, wantTeam)) {
              chosenTeamFull = wantTeam;
              return undefined;
            }
            assignedTeam = wantTeam;
          } else {
            assignedTeam = Game.pickBalancedTeam(base);
          }
        }
        if (base.teamMode && !assignedTeam) {
          roomFullAbort = true;
          return undefined;
        }
        const newId = 'p_' + uid();
        const p = Game.newPlayer(newId, name, selectedAv, false, { hasPhoto: !!myCustomPhoto, deviceId: myDeviceId, team: assignedTeam });
        p.roundId = curRound;
        base.players[newId] = p;
        finalPid = newId;
        Sync.pushFeed(base, { type: 'join', a: name, ai: newId, av: selectedAv });
        return base;
      });
      if (chosenTeamFull) {
        loginPeekRoom = Sync.room;
        peekCode = code;
        selectedJoinTeam = 'auto';
        renderLoginTeamPicker();
        $('loginTeamControls')?.classList.remove('hidden');
        const tBtn2 = $('toggleLoginTeamGridBtn');
        if (tBtn2) tBtn2.textContent = 'ซ่อนตาราง ▴';
        SFX.wrong();
        bump($('loginTeamSection') || el.joinForm, 'shake');
        toast(`${TEAMS[chosenTeamFull].full} เต็มครบ 5/5 คนพอดี! กรุณาเลือกทีมอื่นที่ยังว่าง`, 'error', 3600);
        return;
      }
      if (roomFullAbort) {
        Sync.disconnect();
        SFX.wrong();
        toast('ห้องนี้เต็มครบทั้ง 25 ทีม (125 คน) แล้ว! กรุณาแจ้งครูผู้สอน', 'error', 4200);
        return;
      }
      myId = finalPid;
      Sync.setPlayerId(myId);
      joinedRoundId = (Sync.room && Sync.room.roundId) || 1;
      myLastSnapshot = Sync.room && Sync.room.players[myId]
        ? JSON.parse(JSON.stringify(Sync.room.players[myId])) : null;
      if (myCustomPhoto) {
        SQA_PHOTOS.set(myId, myCustomPhoto);
        Sync.sendAvatar(myId, myCustomPhoto);
      }
      savePlayerSession(code, myId, joinedRoundId, myLastSnapshot, true);
      pinRoomInUrl(code, brokerIdx);
      SFX.join();
      showView('game');
      applyPlayerRoomRender(Sync.room);
      if (reclaimed) {
        SFX.announce('reconnect');
        toast(`${uiIconHtml('check', 16)}<span>กู้คืนโปรไฟล์และคะแนนเดิมในห้องนี้กลับมาแล้ว!</span>`, 'success', 3000);
      }
    } catch (err) {
      SFX.wrong();
      toast('เชื่อมต่อห้องไม่สำเร็จ กรุณาลองใหม่', 'error');
    } finally {
      joiningSubmit = false;
      btn.disabled = false;
    }
  });

  $('leaveBtn').addEventListener('click', () => {
    SFX.click();
    const ok = window.confirm('ต้องการออกจากหน้าจอนี้ชั่วคราวหรือไม่?\n(ถ้าเกมยังไม่จบ คุณสามารถกรอก PIN เดิมหรือกลับเข้ามาด้วยเครื่องนี้เพื่อเล่นต่อคะแนนเดิมได้เสมอ)');
    if (!ok) return;
    leaveRoomToLogin('ออกจากห้องชั่วคราวแล้ว — ถ้าเกมยังไม่จบ กรอก PIN เดิมกลับมาคะแนนยังอยู่ครบ!', true);
  });

  let hintExtraRevealed = false;
  let hintBoostWords = null;
  const thGraphemeSeg = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null;

  function maskKeywordHint(word) {
    const s = String(word || '').trim();
    if (!s) return '';
    const segs = thGraphemeSeg
      ? Array.from(thGraphemeSeg.segment(s), x => x.segment)
      : (s.match(/[\u0E40-\u0E44]?[\u0E01-\u0E2E][\u0E30-\u0E3A\u0E47-\u0E4E]*|./g) || [s]);
    if (segs.length <= 2) return segs[0] + '•••';
    const keep = Math.max(2, Math.ceil(segs.length * 0.5));
    return segs.slice(0, keep).join('') + '•••';
  }

  function renderQuestionHint() {
    if (!currentQ || !el.hintBox) return;
    const q = currentQ;
    const needCount = q.need || (q.kw.length >= 4 ? q.kw.length - 1 : q.kw.length);
    const boostSet = new Set(hintBoostWords || []);
    const chipsHtml = q.kw.map((g, idx) => {
      const w = g[0] || '';
      const unmasked = boostSet.has(w) || (hintExtraRevealed && idx === 0);
      return unmasked
        ? `<span class="px-2 py-0.5 rounded-[4px] bg-[#dcfce7] border border-[#16a34a]/40 text-[#166534] font-extrabold">"${esc(w)}"</span>`
        : `<span class="px-2 py-0.5 rounded-[4px] bg-white border border-[#f59e0b]/40 text-[#92400e] font-bold">${esc(maskKeywordHint(w))}</span>`;
    }).join('');
    const boostBanner = hintBoostWords
      ? `<div class="inline-flex items-center gap-1 font-extrabold text-[#198038]">${itemIconHtml('boost', 15)}<span>น้ำยาวิทย์ส่องคำสำคัญให้แล้ว:</span></div>`
      : '';
    const moreBtn = (!hintExtraRevealed && !hintBoostWords && q.kw.length > 0)
      ? `<div><button type="button" data-reveal-more-hint="1" class="text-[11px] font-extrabold text-[#1368ce] hover:underline">ยังนึกคำไม่ออก? แง้มคำสำคัญให้ 1 คำ</button></div>`
      : '';
    el.hintBox.innerHTML = `
      ${boostBanner}
      <div class="font-bold text-[#78350f]"><span class="font-extrabold text-[#b45309]">แนวทางคิด:</span> ${esc(q.hint || `ลองนึกถึงประเด็นสำคัญ ${needCount} ส่วนที่เกี่ยวข้องกับคำถามนี้`)}</div>
      <div class="flex flex-wrap items-center gap-1 pt-1.5 border-t border-[#f59e0b]/25">
        <span class="text-[11px] font-extrabold text-[#92400e]">คำขึ้นต้นช่วยนึก (ครบ ≥${needCount} ประเด็น):</span>
        ${chipsHtml}
      </div>
      ${moreBtn}`;
  }

  function openQuestion(rawCode) {
    const code = normCode(rawCode);
    const q = code && QUESTION_MAP[code];
    if (!q) {
      SFX.wrong();
      bump(el.cardCodeForm, 'shake');
      toast('ไม่พบรหัสการ์ดนี้ (ลอง G-01 ถึง R-12)', 'error');
      return;
    }
    const me = Sync.room && Sync.room.players[myId];
    if (me && me.answered[q.id]) {
      SFX.partial();
      toast(`การ์ด ${prettyCode(q.id)} ตอบได้ +${me.answered[q.id]} แต้มไปแล้ว! ลองใบใหม่เลย`, 'warn');
      return;
    }

    currentQ = q;
    const c = COLORS[q.color];
    const f = FILMS[q.film];
    const isX2 = !!(me && me.x2Active);
    el.qHeader.style.background = c.bg;
    el.qHeader.style.color = c.text;
    el.qCodeBadge.textContent = `${c.shape} ${prettyCode(q.id)}`;
    el.qLevelBadge.textContent = `${c.name} • ${c.level}`;
    el.qPointsBadge.innerHTML = isX2
      ? `${itemIconHtml('x2', 15)}<span>${c.points * 2} แต้ม (x2!)</span>`
      : `<span>${c.points} แต้ม</span>`;
    el.qFilmBadge.style.background = f.color;
    el.qFilmBadge.innerHTML = `${filmIconHtml(q.film, 16)}<span>${esc(f.short)}</span>`;
    el.qText.textContent = q.q;

    hintExtraRevealed = false;
    hintBoostWords = null;
    el.hintBox.classList.add('hidden');
    if ($('hintToggleLabel')) $('hintToggleLabel').textContent = 'ดูคำใบ้ช่วยคิด';
    renderQuestionHint();

    el.answerInput.value = '';
    el.answerInput.disabled = false;
    el.submitAnswerBtn.disabled = false;
    el.submitAnswerBtn.classList.remove('hidden');
    el.gradeResult.classList.add('hidden');
    el.modelAnswerBox.classList.add('hidden');
    el.nextCardBtn.classList.add('hidden');

    el.scanPanel.classList.add('hidden');
    el.questionPanel.classList.remove('hidden');
    SFX.pop();
    setTimeout(() => el.answerInput.focus(), 120);
  }

  function backToScan() {
    SFX.click();
    currentQ = null;
    el.questionPanel.classList.add('hidden');
    el.scanPanel.classList.remove('hidden');
  }
  $('backToScanBtn').addEventListener('click', backToScan);
  el.nextCardBtn.addEventListener('click', backToScan);
  el.hintToggleBtn.addEventListener('click', () => {
    SFX.click();
    const isNowHidden = el.hintBox.classList.toggle('hidden');
    if ($('hintToggleLabel')) $('hintToggleLabel').textContent = isNowHidden ? 'ดูคำใบ้ช่วยคิด' : 'ซ่อนคำใบ้';
  });
  el.hintBox?.addEventListener('click', e => {
    const revBtn = e.target && e.target.closest ? e.target.closest('[data-reveal-more-hint]') : null;
    if (!revBtn) return;
    SFX.pop();
    hintExtraRevealed = true;
    renderQuestionHint();
  });

  el.cardCodeForm.addEventListener('submit', e => {
    e.preventDefault();
    const val = el.cardCodeInput.value.trim();
    if (!val) return;
    el.cardCodeInput.value = '';
    openQuestion(val);
  });

  document.querySelectorAll('[data-pick-color]').forEach(btn => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.pickColor;
      const me = Sync.room && Sync.room.players[myId];
      const pool = QUESTIONS.filter(q => q.color === col && !(me && me.answered[q.id]));
      if (!pool.length) {
        toast(`คุณตอบการ์ด${COLORS[col].name}ครบทุกใบแล้ว!`, 'success');
        return;
      }
      openQuestion(pool[rand(pool.length)].id);
    });
  });

  async function stopScanner() {
    el.scannerBox.classList.add('hidden');
    if (!qrScanner) return;
    try { await qrScanner.stop(); } catch (e) {}
    try { qrScanner.clear(); } catch (e) {}
    qrScanner = null;
  }

  function extractCardFromQrText(decoded) {
    let extracted = decoded;
    try {
      const u = new URL(decoded);
      if (u.searchParams.get('card')) extracted = u.searchParams.get('card');
    } catch (e) {}
    return normCode(extracted);
  }

  let html5QrPromise = null;
  function ensureHtml5Qrcode() {
    if (window.Html5Qrcode) return Promise.resolve(true);
    if (html5QrPromise) return html5QrPromise;
    const loadOne = src => new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = () => res(!!window.Html5Qrcode); s.onerror = rej;
      document.head.appendChild(s);
    });
    html5QrPromise = loadOne('vendor/html5-qrcode.min.js')
      .catch(() => loadOne('https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'))
      .catch(() => { html5QrPromise = null; return false; });
    return html5QrPromise;
  }

  el.openScannerBtn.addEventListener('click', async () => {
    SFX.click();
    // หากเปิดใน LINE ที่บล็อกกล้องสด ให้เปิดกล้องมือถือถ่ายภาพ QR แทนทันที!
    if (isLineBrowser()) {
      toast(`${uiIconHtml('phone', 16)}<span>เปิดผ่าน LINE — ใช้กล้องมือถือถ่ายรูป QR การ์ดได้เลย!</span>`, 'info', 2800);
      el.qrFileInput?.click();
      return;
    }
    if (!window.Html5Qrcode) {
      toast(`${uiIconHtml('camera', 16)}<span>กำลังเตรียมกล้องสแกน QR...</span>`, 'info', 1400);
      const ok = await ensureHtml5Qrcode();
      if (!ok) {
        toast('ยังโหลดตัวสแกนไม่สำเร็จ กรุณาพิมพ์รหัสการ์ดด้านล่างแทน', 'warn');
        return;
      }
    }
    el.scannerBox.classList.remove('hidden');
    try {
      qrScanner = new Html5Qrcode('reader');
      await qrScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        async decoded => {
          const code = extractCardFromQrText(decoded);
          if (!code || !QUESTION_MAP[code]) return;
          await stopScanner();
          openQuestion(code);
        }
      );
    } catch (err) {
      await stopScanner();
      toast(`${uiIconHtml('camera', 16)}<span>กล้องสดถูกบล็อก — กดปุ่ม "ถ่ายรูป QR การ์ด" ด้านล่างแทนได้เลย!</span>`, 'warn', 3800);
    }
  });
  $('closeScannerBtn').addEventListener('click', () => { SFX.click(); stopScanner(); });

  // ถอดรหัส QR Code จากรูปถ่ายกล้องมือถือ (ทำงานได้ 100% แม้เปิดใน LINE!)
  el.qrFileInput?.addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!window.Html5Qrcode) {
      const ok = await ensureHtml5Qrcode();
      if (!ok) {
        toast('กรุณาพิมพ์รหัสการ์ดแทน (เช่น G-01)', 'warn');
        return;
      }
    }
    toast(`${uiIconHtml('search', 16)}<span>กำลังอ่าน QR Code จากรูปถ่าย...</span>`, 'info', 1800);
    try {
      const reader = new Html5Qrcode('qrFileDecoder');
      const decoded = await reader.scanFile(file, false);
      try { reader.clear(); } catch (e2) {}
      const code = extractCardFromQrText(decoded);
      if (code && QUESTION_MAP[code]) {
        openQuestion(code);
      } else {
        SFX.wrong();
        toast('ไม่พบรหัสการ์ดคำถามในรูปนี้ ลองถ่ายใกล้ขึ้นอีกนิดนะ', 'error');
      }
    } catch (err) {
      SFX.wrong();
      toast('อ่าน QR จากรูปไม่สำเร็จ ลองถ่ายให้ชัดขึ้นหรือพิมพ์รหัสการ์ด (เช่น G-01)', 'warn', 3500);
    }
  });

  let answerBusy = false;
  let bonusBusy = false;
  let bossBusy = false;

  el.answerForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!currentQ || answerBusy) return;
    const ans = el.answerInput.value.trim();
    if (!ans) {
      SFX.wrong();
      bump(el.answerInput, 'shake');
      toast('พิมพ์คำตอบก่อนกดส่งนะ', 'warn');
      return;
    }

    answerBusy = true;
    try {
      const res = Grader.grade(ans, currentQ);
      el.gradeResult.classList.remove('hidden');
      el.gradeTierLabel.textContent = res.label;
      el.gradeTierLabel.style.color = res.color;
      el.gradePctText.textContent = `${res.accuracy}%`;
      el.gradePctText.style.color = res.color;

      el.gradeBar.style.transition = 'none';
      el.gradeBar.style.width = '0%';
      el.gradeBar.style.background = res.color;
      requestAnimationFrame(() => {
        el.gradeBar.style.transition = '';
        el.gradeBar.style.width = `${res.accuracy}%`;
      });

      // ส่งสถิติการตอบตรงให้ Host สำหรับสรุปประเด็นความรู้หลังเกม (Teacher Debrief — ไม่กระจายไปหาเพื่อนอีก 199 คน!)
      Sync.sendAnswerStat({ qid: currentQ.id, film: currentQ.film, acc: res.accuracy, pass: res.multiplier > 0 });

      if (res.multiplier === 0) {
        SFX.wrong();
        SFX.announce('gradeMiss');
        bump(el.gradeResult, 'shake');
        await Sync.transact(r => { if (r) Game.resetStreak(r, myId); return r; });
        el.gradeOutcomeBox.className = 'rounded-[4px] p-3 text-sm bg-[#e21b3c] text-white font-extrabold';
        el.gradeOutcomeBox.textContent = 'ความแม่นยำยังไม่ถึง 25% — ลองดูคำใบ้ด้านบนแล้วอธิบายเพิ่มอีกนิดนะ!';
        el.hintBox.classList.remove('hidden');
        if ($('hintToggleLabel')) $('hintToggleLabel').textContent = 'ซ่อนคำใบ้';
        return;
      }

      el.answerInput.disabled = true;
      el.submitAnswerBtn.disabled = true;
      el.submitAnswerBtn.classList.add('hidden');

      const luckyItem = (currentQ.color === 'red' && Math.random() < Game.cfg.redItemChance)
        ? Game.randomItem() : null;

      let applied = null;
      await Sync.transact(room => {
        if (!room) return;
        applied = Game.applyAnswer(room, myId, currentQ, res.multiplier, res.accuracy, luckyItem);
        return room;
      });

      const pts = applied ? applied.pts : Math.round(COLORS[currentQ.color].points * res.multiplier);
      const doubled = applied ? applied.doubled : false;
      const streak = applied ? (applied.streak || 0) : 0;
      const streakBonus = applied ? (applied.streakBonus || 0) : 0;
      const finalItem = (applied && applied.rewardItem) || luckyItem;
      const fromStreak = !!(applied && applied.fromStreak);
      if (res.accuracy >= 80) { SFX.correct(); SFX.announce('gradePerfect'); }
      else if (res.accuracy >= 50) { SFX.partial(); SFX.announce('gradeClose'); }
      else { SFX.partial(); SFX.announce('gradePartial'); }

      el.gradeOutcomeBox.className = 'rounded-[5px] p-3 text-sm bg-[#26890c] text-white font-extrabold flex items-center justify-between gap-2';
      const streakTag = streak >= 2
        ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#f97316] text-white text-[11px] font-black ml-1">${uiIconHtml('flameMini', 12, 'text-[#fde047]')} ${streak}× (+${streakBonus})</span>`
        : '';
      const isTmOutcome = !!(Sync.room && Sync.room.teamMode);
      el.gradeOutcomeBox.innerHTML = `
        <span>${isTmOutcome ? 'ถูกต้อง! บวกคะแนนรวมเข้าทีม' : 'ถูกต้อง! คะแนนที่ได้รับ'}${streakTag}</span>
        <span class="font-display text-xl font-black shrink-0">+${pts}${doubled ? ' <span class="x2tag text-xs">x2!</span>' : ''}</span>`;

      el.modelAnswerText.textContent = currentQ.model;
      el.modelAnswerBox.classList.remove('hidden');
      el.nextCardBtn.classList.remove('hidden');

      if (finalItem) {
        const boxTitle = fromStreak
          ? `คอมโบไฟลุก ${streak} ข้อติด! รับกล่องสุ่มฟรี!`
          : 'โบนัสพิเศษจากการ์ดสีแดง!';
        setTimeout(() => showMysteryBox(finalItem, boxTitle), 650);
      }
    } finally {
      answerBusy = false;
    }
  });

  function showMysteryBox(itemKey, title) {
    mysteryItemPending = itemKey;
    mysteryOpen = true;
    el.bonusStepQ.classList.add('hidden');
    el.bonusStepBox.classList.remove('hidden');
    el.mysteryTitle.textContent = title || 'ยินดีด้วย! กดเปิดกล่องสุ่ม!';
    el.mysteryBoxVisual.innerHTML = heroIconHtml('giftBox', 124);
    el.mysteryBoxVisual.className = 'select-none cursor-pointer box-shake inline-flex items-center justify-center my-2';
    el.mysteryReward.classList.add('hidden');
    el.openMysteryBtn.classList.remove('hidden');
    el.closeMysteryBtn.classList.add('hidden');
    el.bonusOverlay.classList.remove('hidden');
  }

  function openMysteryBoxNow() {
    if (!mysteryItemPending) return;
    const itemKey = mysteryItemPending;
    mysteryItemPending = null; // กันแตะกล่องรัวซ้ำสองรอบในช่วงแอนิเมชัน 380ms
    const it = ITEMS[itemKey];
    el.mysteryBoxVisual.className = 'select-none inline-flex items-center justify-center my-2 box-open';
    el.openMysteryBtn.classList.add('hidden');
    SFX.item();
    confetti(2000, 90);
    setTimeout(() => {
      el.mysteryBoxVisual.classList.add('hidden');
      el.rewardEmoji.style.background = it.color;
      el.rewardEmoji.innerHTML = itemIconHtml(it.key, 66);
      el.rewardName.textContent = `ได้รับ "${it.name}"!`;
      el.rewardDesc.textContent = it.desc;
      el.mysteryReward.classList.remove('hidden');
      el.closeMysteryBtn.classList.remove('hidden');
    }, 380);
  }
  el.openMysteryBtn.addEventListener('click', openMysteryBoxNow);
  el.mysteryBoxVisual.addEventListener('click', openMysteryBoxNow);
  el.closeMysteryBtn.addEventListener('click', () => {
    SFX.click();
    mysteryOpen = false;
    mysteryItemPending = null;
    el.mysteryBoxVisual.classList.remove('hidden');
    el.bonusOverlay.classList.add('hidden');
  });

  el.bonusForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (bonusBusy) return;
    if (bonusExpiredLocal) {
      SFX.wrong();
      toast(`${uiIconHtml('clock', 16)}<span>หมดเวลาคำถามโบนัสแล้ว!</span>`, 'error');
      return;
    }
    const room = Sync.room;
    if (!room || !room.bonus) return;
    const bq = BONUS_MAP[room.bonus.qid];
    if (!bq) return;
    const ans = el.bonusInput.value.trim();
    if (!ans) { SFX.wrong(); return; }

    bonusBusy = true;
    try {
      const res = Grader.grade(ans, bq);
      const passed = res.accuracy >= Game.cfg.bonusPassThreshold;
      Sync.sendAnswerStat({ qid: bq.id, film: bq.film, acc: res.accuracy, pass: passed });

      el.bonusGradeBox.classList.remove('hidden');
      el.bonusGradeLabel.textContent = res.label;
      el.bonusGradeLabel.style.color = res.color;
      el.bonusGradePct.textContent = `${res.accuracy}%`;
      el.bonusGradePct.style.color = res.color;
      el.bonusGradeBar.style.width = `${res.accuracy}%`;
      el.bonusGradeBar.style.background = res.color;

      if (!passed) {
        SFX.wrong();
        toast(`ต้องแม่นยำอย่างน้อย ${Game.cfg.bonusPassThreshold}% ลองอธิบายให้ชัดเจนขึ้นอีกนิด!`, 'warn');
        return;
      }

      if (el.bonusSubmitBtn) el.bonusSubmitBtn.disabled = true;
      const reward = Game.randomItem();
      const bid = room.bonus.id;
      let ok = false;
      await Sync.transact(r => {
        ok = Game.applyBonusWin(r, myId, bid, res.accuracy, reward);
        return r;
      });
      if (ok) {
        SFX.correct();
        showMysteryBox(reward, 'ตอบโบนัสผ่าน! เปิดกล่องสุ่มเลย!');
      } else {
        el.bonusOverlay.classList.add('hidden');
        toast('คุณรับรางวัลโบนัสรอบนี้ไปแล้ว', 'info');
      }
    } finally {
      bonusBusy = false;
    }
  });

  let showAllItemsDock = false;
  function renderItemDock(me) {
    if (!el.itemDock) return;
    const owned = ITEM_KEYS.filter(k => ((me.items && me.items[k]) || 0) > 0 || (k === 'x2' && me.x2Active));
    const keysToShow = showAllItemsDock ? ITEM_KEYS : owned;
    if (!showAllItemsDock) {
      el.itemDock.className = 'flex items-center gap-1.5 overflow-x-auto';
      const itemsHtml = owned.length
        ? owned.map(k => {
            const it = ITEMS[k];
            const count = (me.items && me.items[k]) || 0;
            const isX2On = k === 'x2' && me.x2Active;
            return `
              <button data-item="${k}" class="item-btn item-owned relative py-1.5 px-2.5 flex items-center gap-1.5 text-white shrink-0"
                style="background:${it.color};box-shadow:inset 0 2px 0 rgba(255,255,255,0.22), 0 3px 0 ${it.dark}">
                ${count > 0 ? `<span class="item-badge">${count}</span>` : ''}
                <span class="w-5 h-5 rounded-[4px] bg-black/20 grid place-items-center shrink-0">${itemIconHtml(k, 17)}</span>
                <span class="text-[11px] font-display font-extrabold whitespace-nowrap">${isX2On ? 'x2 เปิดอยู่!' : it.name}</span>
              </button>`;
          }).join('')
        : `<div class="flex-1 text-[11px] font-bold text-white/75 px-2 py-1 truncate">ยังไม่มีไอเทม — ตอบการ์ดแดงหรือโบนัสเพื่อลุ้นรับ</div>`;
      el.itemDock.innerHTML = `${itemsHtml}<button type="button" data-toggle-all-items="1" class="ml-auto shrink-0 px-2.5 py-2 rounded-[5px] bg-white/15 hover:bg-white/25 text-white text-[10px] font-extrabold whitespace-nowrap">ทั้งหมด (9) ▴</button>`;
    } else {
      el.itemDock.className = 'space-y-1.5';
      el.itemDock.innerHTML = `
        <div class="flex items-center justify-between px-1">
          <span class="text-[10px] font-extrabold text-white/80 uppercase">กระเป๋าไอเทมทั้งหมด 9 ชนิด</span>
          <button type="button" data-toggle-all-items="1" class="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white text-[10px] font-extrabold">ย่อแถบ ▾</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${keysToShow.map(k => {
            const it = ITEMS[k];
            const count = (me.items && me.items[k]) || 0;
            const isX2On = k === 'x2' && me.x2Active;
            return `
              <button data-item="${k}" class="item-btn relative py-1.5 px-1.5 flex items-center justify-center gap-1.5 text-white ${count === 0 && !isX2On ? 'empty' : 'item-owned'}"
                style="background:${it.color};box-shadow:inset 0 2px 0 rgba(255,255,255,0.22), 0 3px 0 ${it.dark}">
                ${count > 0 ? `<span class="item-badge">${count}</span>` : ''}
                <span class="w-6 h-6 rounded-[4px] bg-black/20 grid place-items-center shrink-0">${itemIconHtml(k, 20)}</span>
                <span class="text-[11px] font-display font-extrabold leading-tight truncate">${isX2On ? 'x2 เปิดอยู่!' : it.name}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    el.itemDock.querySelectorAll('[data-item]').forEach(btn => {
      btn.addEventListener('click', () => handleItemTap(btn.dataset.item));
    });
    el.itemDock.querySelectorAll('[data-toggle-all-items]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.click();
        showAllItemsDock = !showAllItemsDock;
        renderItemDock(me);
      });
    });
  }

  async function handleItemTap(kind) {
    const room = Sync.room;
    const me = room && room.players[myId];
    if (!me) return;
    const count = (me.items && me.items[kind]) || 0;

    if (kind === 'shield') {
      SFX.click();
      toast(count > 0 ? `${itemIconHtml('shield', 18)}<span>มีโล่ ${count} อัน — ป้องกันการโจมตีทุกชนิดอัตโนมัติ!</span>` : 'ยังไม่มีโล่ป้องกัน (หาได้จากโบนัสหรือการ์ดแดง)', 'info');
      return;
    }
    if (count <= 0) {
      SFX.wrong();
      toast(`ยังไม่มีไอเทม ${ITEMS[kind].name} (ลุ้นจากโบนัสหรือการ์ดแดง!)`, 'warn');
      return;
    }

    if (kind === 'x2') {
      if (me.x2Active) { toast(`${itemIconHtml('x2', 18)}<span>คูณสองเปิดใช้งานอยู่แล้ว! ตอบข้อต่อไปได้เลย</span>`, 'info'); return; }
      await Sync.transact(r => { Game.useX2(r, myId); return r; });
      SFX.item();
      toast(`${itemIconHtml('x2', 18)}<span>เปิดใช้งานคูณสอง! การ์ดใบถัดไปได้ 2 เท่า</span>`, 'success');
      if (currentQ && !el.questionPanel.classList.contains('hidden')) {
        const c = COLORS[currentQ.color];
        el.qPointsBadge.innerHTML = `${itemIconHtml('x2', 15)}<span>${c.points * 2} แต้ม (x2!)</span>`;
      }
      return;
    }

    if (kind === 'boost') {
      let res = null;
      await Sync.transact(r => { res = Game.useBoost(r, myId); return r; });
      if (!res) return;
      SFX.potion();
      SFX.announce('boost', { a: me.name, pts: res.pts });
      if (currentQ && !el.questionPanel.classList.contains('hidden')) {
        hintBoostWords = currentQ.kw.slice(0, 2).map(g => g[0]);
        renderQuestionHint();
        el.hintBox.classList.remove('hidden');
        if ($('hintToggleLabel')) $('hintToggleLabel').textContent = 'ซ่อนคำใบ้';
        toast(`${itemIconHtml('boost', 18)}<span>ดื่มน้ำยาวิทย์! รับ +${res.pts} แต้ม &amp; เปิดคำใบ้แล้ว!</span>`, 'success', 3200);
      } else {
        toast(`${itemIconHtml('boost', 18)}<span>ดื่มน้ำยาวิทย์! รับฟรี +${res.pts} แต้มทันที!</span>`, 'success');
      }
      return;
    }

    const teamScoreMap = {};
    if (room.teamMode) {
      for (const tObj of Game.activeTeamRanking(room)) teamScoreMap[tObj.key] = tObj.score;
    }
    const others = Game.ranking(room)
      .filter(p => p.id !== myId && !(room.teamMode && me.team && p.team === me.team))
      .sort((a, b) => room.teamMode
        ? ((teamScoreMap[b.team] || 0) - (teamScoreMap[a.team] || 0) || b.score - a.score)
        : (b.score - a.score));
    if (!others.length) {
      SFX.wrong();
      toast(room.teamMode ? 'ยังไม่มีผู้เล่นทีมฝั่งตรงข้ามให้ใช้ไอเทมนี้ (ห้ามยิงเพื่อนร่วมทีม!)' : 'ยังไม่มีเพื่อนคนอื่นในห้องให้ใช้ไอเทมนี้', 'warn');
      return;
    }
    SFX.pop();
    activeAttackKind = kind;
    el.targetModalTitle.innerHTML = `${itemIconHtml(kind, 24)}<span>เลือกเพื่อนที่จะใช้ "${ITEMS[kind].name}"</span>`;
    el.targetModalDesc.textContent = `${ITEMS[kind].desc} (แสดง Top 25 หรือพิมพ์ค้นหาชื่อจาก ${others.length} คน)`;
    if (el.targetSearchInput) el.targetSearchInput.value = '';

    let attackSending = false;
    const executeAttack = async tid => {
      if (attackSending) return;
      attackSending = true;
      try {
        const curRoom = Sync.room;
        const targetName = (curRoom && curRoom.players[tid] && curRoom.players[tid].name) || 'เพื่อน';
        el.targetModal.classList.add('hidden');
        let res = null;
        await Sync.transact(r => { res = Game.applyAttack(r, myId, tid, kind); return r; });
        if (!res) return;
        if (res.result === 'sameTeam') {
          SFX.wrong();
          toast('ห้ามโจมตีเพื่อนร่วมทีมเดียวกัน! (ไอเทมไม่ถูกใช้)', 'warn');
          return;
        }
        if (res.result === 'blocked') {
          SFX.block();
          SFX.announce('block', { a: me.name, b: targetName });
          toast(`${itemIconHtml('shield', 18)}<span>เพื่อนมีโล่ป้องกัน! การโจมตีถูกสกัดไว้ได้</span>`, 'warn');
        } else if (res.result === 'steal') {
          SFX.whoosh();
          SFX.announce('steal', { a: me.name, b: targetName, pts: res.amt });
          toast(`${itemIconHtml('steal', 18)}<span>ขโมยมาได้ +${res.amt} แต้ม!</span>`, 'success');
        } else if (res.result === 'zap') {
          SFX.zap();
          SFX.announce('zap', { a: me.name, b: targetName, pts: res.amt });
          toast(`${itemIconHtml('zap', 18)}<span>สายฟ้าฟาด! ลดแต้มเพื่อน -${res.amt} และเราได้ +${res.bonus} แต้ม!</span>`, 'success');
        } else if (res.result === 'blind') {
          SFX.splat();
          SFX.announce('blind', { a: me.name, b: targetName });
          toast(`${itemIconHtml('blind', 18)}<span>ปาระเบิดหมอกควันบังจอ ${esc(targetName)} แล้ว!</span>`, 'info');
        } else if (res.result === 'flip') {
          SFX.dizzy();
          SFX.announce('flip', { a: me.name, b: targetName });
          toast(`${itemIconHtml('flip', 18)}<span>ส่งไวรัสจอตีลังกา 180° ใส่ ${esc(targetName)} แล้ว!</span>`, 'warn');
        } else if (res.result === 'selfie') {
          SFX.shutter();
          SFX.announce('selfie', { a: me.name, b: targetName });
          toast(`${itemIconHtml('selfie', 18)}<span>สั่งให้ ${esc(targetName)} ถ่ายรูปหน้าตลกส่งขึ้นจอใหญ่ครูแล้ว!</span>`, 'info', 3200);
        } else {
          SFX.whoosh();
          SFX.announce('freeze', { a: me.name, b: targetName });
          toast(`${itemIconHtml('freeze', 18)}<span>ส่งพายุน้ำแข็งแช่แข็งหน้าจอ ${esc(targetName)} แล้ว!</span>`, 'ice');
        }
      } finally {
        attackSending = false;
      }
    };

    const renderTargetRows = () => {
      const q = (el.targetSearchInput?.value || '').trim().toLowerCase();
      const filtered = q ? others.filter(t => (t.name || '').toLowerCase().includes(q)) : others;
      const shown = filtered.slice(0, 25);
      el.targetList.innerHTML = shown.map((t, idx) => {
        const dispPts = (room.teamMode && t.team && teamScoreMap[t.team] !== undefined)
          ? `คะแนนทีม ${teamScoreMap[t.team].toLocaleString()} แต้ม`
          : `${t.score.toLocaleString()} แต้ม`;
        return `
        <button data-target="${t.id}" class="w-full p-2.5 rounded-[6px] bg-neutral-100 hover:bg-neutral-200 border-2 border-neutral-300 hover:border-[#333] transition flex items-center justify-between gap-2 text-left">
          <div class="flex items-center gap-2.5 min-w-0">
            ${avatarHtml(t.avatar, 38, '', t.photoBlocked ? '' : t.id)}
            <div class="min-w-0">
              <div class="font-display font-extrabold text-[#333] truncate inline-flex items-center gap-1">${!q && idx === 0 ? uiIconHtml('crownMini', 14, 'text-[#d89e00]') : ''}<span>${esc(t.name)}</span>${room.teamMode && t.team ? teamBadgeHtml(t.team, true) : ''}</div>
              <div class="text-xs font-bold text-neutral-500 inline-flex items-center gap-1">${dispPts} ${t.frozen ? itemIconHtml('freeze', 14) : ''} ${t.blinded ? itemIconHtml('blind', 14) : ''} ${t.flipped ? itemIconHtml('flip', 14) : ''}</div>
            </div>
          </div>
          <span class="btn-3d k-btn-red px-3 py-1.5 text-xs shrink-0">โจมตี!</span>
        </button>`;
      }).join('') || '<div class="text-center text-xs font-bold text-neutral-400 py-5">ไม่พบเพื่อนชื่อนี้</div>';
      el.targetList.querySelectorAll('[data-target]').forEach(b => {
        b.addEventListener('click', () => executeAttack(b.dataset.target));
      });
    };

    if (el.targetSearchInput) el.targetSearchInput.oninput = renderTargetRows;
    if (el.targetRandomBtn) {
      el.targetRandomBtn.onclick = () => {
        const pick = others[rand(others.length)];
        if (pick) executeAttack(pick.id);
      };
    }

    renderTargetRows();
    el.targetModal.classList.remove('hidden');
  }
  $('closeTargetModal').addEventListener('click', () => { SFX.click(); el.targetModal.classList.add('hidden'); });
  el.targetModal.addEventListener('click', e => { if (e.target === el.targetModal) el.targetModal.classList.add('hidden'); });

  el.smashIceBtn.addEventListener('click', async () => {
    if (!wasFrozen) return;
    iceHits++;
    const crackEl = $('crack' + Math.min(5, iceHits));
    if (crackEl) crackEl.classList.add('on');
    const left = Math.max(0, Game.cfg.freezeHits - iceHits);
    el.iceLeftText.textContent = String(left);
    SFX.crack();
    bump(el.smashIceBtn, 'shake');

    if (iceHits >= Game.cfg.freezeHits) {
      wasFrozen = false; // ล็อกทันทีกันแตะรัวซ้ำยิง transaction ซ้ำ!
      SFX.shatter();
      el.iceOverlay.classList.add('shatter-out');
      await Sync.transact(r => { Game.unfreeze(r, myId); return r; });
      setTimeout(() => {
        el.iceOverlay.classList.add('hidden');
        el.iceOverlay.classList.remove('shatter-out');
      }, 320);
    }
  });

  // เช็ดระเบิดหมอกควัน (6 ครั้ง)
  el.wipeBlindBtn.addEventListener('click', async () => {
    if (!wasBlinded) return;
    blindWipes++;
    const cloud = $('smokeCloud' + Math.min(6, blindWipes));
    if (cloud) { cloud.style.opacity = '0'; cloud.style.transform = 'scale(1.5)'; }
    const left = Math.max(0, Game.cfg.blindWipes - blindWipes);
    el.blindLeftText.textContent = String(left);
    SFX.click();
    bump(el.wipeBlindBtn, 'shake');

    if (blindWipes >= Game.cfg.blindWipes) {
      wasBlinded = false;
      SFX.correct();
      el.blindOverlay.classList.add('shatter-out');
      await Sync.transact(r => { Game.unblind(r, myId); return r; });
      setTimeout(() => {
        el.blindOverlay.classList.add('hidden');
        el.blindOverlay.classList.remove('shatter-out');
      }, 300);
    }
  });

  // ซ่อมหน้าจอตีลังกา 180° (4 ครั้ง)
  el.repairFlipBtn.addEventListener('click', async () => {
    if (!wasFlipped) return;
    flipRepairs++;
    const left = Math.max(0, Game.cfg.flipRepairs - flipRepairs);
    el.flipLeftText.textContent = String(left);
    SFX.click();
    bump(el.repairFlipBtn, 'shake');

    if (flipRepairs >= Game.cfg.flipRepairs) {
      wasFlipped = false;
      SFX.correct();
      await Sync.transact(r => { Game.unflip(r, myId); return r; });
      el.gameView.classList.remove('flipped-screen');
      $('playerBossCard')?.classList.remove('flipped-screen');
      el.flipOverlay.classList.add('hidden');
      toast(`${uiIconHtml('wrench', 16)}<span>ซ่อมหน้าจอกลับมาตั้งตรงแล้ว!</span>`, 'success');
    }
  });

  // ===================== ระบบกล้องถ่ายรูปหน้าตลก (Selfie Lock) =====================
  async function startSelfieCamera() {
    snappedSelfieDataUrl = '';
    el.selfiePreviewImg.classList.add('hidden');
    el.selfieVideo.classList.remove('hidden');
    el.selfieCamFallbackMsg?.classList.add('hidden');
    el.snapSelfieBtn.classList.remove('hidden');
    el.selfieSnapControls.classList.remove('hidden');
    el.selfieSendControls.classList.add('hidden');
    el.selfieStepWaiting.classList.add('hidden');
    el.selfieStepCamera.classList.remove('hidden');

    const activateNativeCamFallback = () => {
      el.selfieVideo.classList.add('hidden');
      el.selfieCamFallbackMsg?.classList.remove('hidden');
      el.snapSelfieBtn.classList.add('hidden');
      if (el.selfieNativeCamBtn) {
        el.selfieNativeCamBtn.className = 'btn-3d k-btn-green py-3.5 px-2 text-sm flex items-center justify-center gap-1 cursor-pointer col-span-2';
      }
    };

    if (isLineBrowser()) {
      // ใน LINE กล้องสดมักจอดำ -> สลับไปเน้นปุ่มเปิดกล้องมือถือ native ให้ใช้งานได้ทันที!
      activateNativeCamFallback();
      return;
    }

    if (selfieStream) return;
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        selfieStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
          audio: false
        });
        el.selfieVideo.srcObject = selfieStream;
        if (el.selfieNativeCamBtn) {
          el.selfieNativeCamBtn.className = 'btn-3d k-btn-blue py-2.5 px-2 text-xs flex items-center justify-center gap-1 cursor-pointer';
        }
      } else {
        activateNativeCamFallback();
      }
    } catch (e) {
      activateNativeCamFallback();
    }
  }

  function stopSelfieCamera() {
    if (selfieStream) {
      try { selfieStream.getTracks().forEach(t => t.stop()); } catch (e) {}
      selfieStream = null;
    }
    if (el.selfieVideo) el.selfieVideo.srcObject = null;
  }

  function showSelfiePreview(dataUrl) {
    snappedSelfieDataUrl = dataUrl;
    el.selfiePreviewImg.src = dataUrl;
    el.selfiePreviewImg.classList.remove('hidden');
    el.selfieVideo.classList.add('hidden');
    el.selfieSnapControls.classList.add('hidden');
    el.selfieSendControls.classList.remove('hidden');
  }

  el.snapSelfieBtn.addEventListener('click', () => {
    SFX.shutter();
    const v = el.selfieVideo;
    if (!selfieStream || !v.videoWidth) {
      // กรณีเครื่องไม่มีกล้องเว็บแคม ให้สร้างภาพหน้าตลกจำลองทันที
      const me = Sync.room && Sync.room.players[myId];
      showSelfiePreview(makeFunnyFaceDataUrl(me ? me.name : 'Player', me ? me.avatar : 0));
      return;
    }
    const cv = document.createElement('canvas');
    cv.width = 360; cv.height = 360;
    const c = cv.getContext('2d');
    const vw = v.videoWidth, vh = v.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2, sy = (vh - side) / 2;
    c.save();
    c.translate(360, 0);
    c.scale(-1, 1); // กลับซ้ายขวาเหมือนกระจกเซลฟี่
    c.drawImage(v, sx, sy, side, side, 0, 0, 360, 360);
    c.restore();
    // ใส่กรอบสติกเกอร์หน้าตลกเล็กน้อย
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillRect(0, 312, 360, 48);
    c.fillStyle = '#ffa602';
    c.font = 'bold 22px Kanit, sans-serif';
    c.textAlign = 'center';
    const me = Sync.room && Sync.room.players[myId];
    c.fillText(`หน้าตลกของ ${me ? me.name : ''}!`, 180, 343);
    showSelfiePreview(cv.toDataURL('image/jpeg', 0.65));
  });

  el.mockSelfieBtn.addEventListener('click', () => {
    SFX.shutter();
    const me = Sync.room && Sync.room.players[myId];
    showSelfiePreview(makeFunnyFaceDataUrl(me ? me.name : 'Player', me ? me.avatar : 0));
  });

  el.selfieFileInput.addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = 360; cv.height = 360;
        const c = cv.getContext('2d');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        c.drawImage(img, sx, sy, side, side, 0, 0, 360, 360);
        SFX.shutter();
        showSelfiePreview(cv.toDataURL('image/jpeg', 0.65));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  el.retakeSelfieBtn.addEventListener('click', () => {
    SFX.click();
    startSelfieCamera();
  });

  el.changeSelfieBtn.addEventListener('click', () => {
    SFX.click();
    startSelfieCamera();
  });

  el.sendSelfieBtn.addEventListener('click', async () => {
    if (!snappedSelfieDataUrl) return;
    SFX.shutter();
    stopSelfieCamera();
    const photo = snappedSelfieDataUrl;
    localSubmittedSelfieUrl = photo;
    try { sessionStorage.setItem(`sqa_selfie_buf_${roomCode}_${myId}`, photo); } catch (e) {}
    // ส่งไฟล์รูปถ่ายตรงถึงหน้าจอครูผ่านช่อง /selfie เท่านั้น (ไม่กระจายไปโหลดบนมือถือเพื่อนอีก 199 เครื่อง!)
    Sync.sendSelfie(myId, photo);
    await Sync.transact(r => {
      if (r) Game.submitSelfie(r, myId, 'sent');
      return r;
    });
    el.selfieStepCamera.classList.add('hidden');
    el.selfieStepWaiting.classList.remove('hidden');
    el.selfieWaitingImg.src = photo;
    toast(`${itemIconHtml('selfie', 18)}<span>ส่งรูปหน้าตลกขึ้นจอใหญ่ครูแล้ว! รอครูกดอนุญาตนะ</span>`, 'info', 3200);
  });

  function renderPlayerTimers() {
    if (playerMatchTotalSec > 0 && el.hdrTimerBar && el.hdrTimer) {
      const clockStr = formatClock(playerMatchRemMs);
      const sec = Math.ceil(playerMatchRemMs / 1000);
      const urgent = sec <= 30 && Sync.room && Sync.room.status === 'playing';
      const pct = Math.max(0, Math.min(100, Math.round((playerMatchRemMs / Math.max(1000, playerMatchTotalSec * 1000)) * 200) / 2));
      const mSig = `${clockStr}|${urgent ? 1 : 0}|${pct}`;
      if (mSig !== lastMatchTimerSig) {
        lastMatchTimerSig = mSig;
        el.hdrTimerBar.classList.remove('hidden');
        el.hdrTimer.textContent = clockStr;
        el.hdrTimer.classList.toggle('timer-pill-urgent', !!urgent);
        if (el.hdrTimerFill) {
          el.hdrTimerFill.style.width = `${pct}%`;
          el.hdrTimerFill.style.background = urgent ? '#e21b3c' : '#ffa602';
        }
      }
    } else if (el.hdrTimerBar && lastMatchTimerSig !== 'off') {
      lastMatchTimerSig = 'off';
      el.hdrTimerBar.classList.add('hidden');
    }

    if (activeBonusId && el.playerBonusRing && el.playerBonusBar) {
      const sec = Math.max(0, Math.ceil(playerBonusRemMs / 1000));
      const pct = Math.max(0, Math.min(100, (playerBonusRemMs / Math.max(1000, playerBonusDurMs)) * 100));
      el.playerBonusRing.textContent = String(sec);
      el.playerBonusRing.classList.toggle('warn', sec <= 8 && sec > 5);
      el.playerBonusRing.classList.toggle('urgent', sec <= 5);
      el.playerBonusBar.style.width = `${pct}%`;
      el.playerBonusBar.style.background = sec <= 5 ? '#e21b3c' : (sec <= 8 ? '#d89e00' : '#46178f');

      if (playerBonusRemMs <= 0 && !bonusExpiredLocal) {
        bonusExpiredLocal = true;
        if (el.bonusSubmitBtn) {
          el.bonusSubmitBtn.disabled = true;
          el.bonusSubmitBtn.innerHTML = `${uiIconHtml('clock', 18)}<span>หมดเวลาแล้ว!</span>`;
        }
      }
    }
    const fBar = $('playerFeverBar');
    const fTxt = $('playerFeverTimer');
    if (fBar && fTxt) {
      if (playerFeverId && playerFeverRemMs > 0 && Sync.room && Sync.room.status !== 'ended') {
        const fClock = formatClock(playerFeverRemMs);
        if (lastFeverTimerSig !== fClock) {
          lastFeverTimerSig = fClock;
          fBar.classList.remove('hidden');
          fTxt.textContent = fClock;
        }
      } else if (lastFeverTimerSig !== 'off') {
        lastFeverTimerSig = 'off';
        fBar.classList.add('hidden');
      }
    }

    const pbTimer = $('playerBossTimer');
    if (pbTimer && activeBossId && Sync.room && Sync.room.boss && Sync.room.boss.status === 'active') {
      const bClock = formatClock(playerBossRemMs);
      if (lastBossTimerSig !== bClock) {
        lastBossTimerSig = bClock;
        pbTimer.textContent = bClock;
      }
    }
  }

  // ===================== CO-OP BOSS RAID (ฝั่งมือถือผู้เล่น) =====================
  let activeBossId = '';
  let playerBossArtKey = '';
  let playerBossRemMs = 0;
  let playerBossLastTickAt = 0;
  let bossMinimized = false;
  let bossDismissedResultId = '';
  let bossMyLocalDmg = 0;
  let bossWaveNum = 1;
  let currentBossQ = null;
  let playerBossActionTimer = null;
  const bossSeenQ = new Set();

  function playPlayerBossAction(cls, durationMs) {
    const sprite = $('playerBossArt');
    if (!sprite) return;
    if (playerBossActionTimer) { clearTimeout(playerBossActionTimer); playerBossActionTimer = null; }
    sprite.classList.remove('boss-lunge', 'boss-hit', 'boss-spawn');
    void sprite.offsetWidth;
    sprite.classList.add(cls);
    playerBossActionTimer = setTimeout(() => {
      sprite.classList.remove(cls);
      playerBossActionTimer = null;
    }, durationMs);
  }

  function spawnPlayerBossFx(cls, durationMs) {
    const layer = $('playerBossDmgPop');
    if (!layer) return;
    const fx = document.createElement('div');
    fx.className = cls;
    layer.appendChild(fx);
    setTimeout(() => fx.remove(), durationMs);
  }

  function spawnPlayerBossDmgPop(dmg, crit) {
    playPlayerBossAction('boss-hit', 460);
    spawnPlayerBossFx(crit ? 'boss-slash-fx boss-slash-crit' : 'boss-slash-fx', 380);
    const layer = $('playerBossDmgPop');
    if (!layer) return;
    const pop = document.createElement('div');
    pop.className = 'boss-dmg-pop';
    pop.innerHTML = `<div class="px-2 py-0.5 rounded-[5px] font-display font-black text-base shadow border-2 border-white ${crit ? 'bg-[#facc15] text-[#1e1b2e]' : 'bg-[#e21b3c] text-white'}">-${dmg}!${crit ? ' CRIT!' : ''}</div>`;
    layer.appendChild(pop);
    setTimeout(() => pop.remove(), 1350);
  }

  function loadNextBossWave(bossKey) {
    const q = Game.pickBossQuestion(bossKey, bossSeenQ);
    if (!q) return;
    currentBossQ = q;
    bossSeenQ.add(q.id);
    const film = FILMS[q.film] || FILMS.f1;
    const wb = $('playerBossWaveBadge');
    const fb = $('playerBossFilmBadge');
    const qt = $('playerBossQ');
    const inp = $('bossAnswerInput');
    const btn = $('bossAttackBtn');
    const resBox = $('bossHitResult');
    const nextBtn = $('bossNextWaveBtn');
    if (wb) wb.textContent = `ระลอกที่ ${bossWaveNum}`;
    if (fb) {
      fb.style.background = film.color;
      fb.innerHTML = `${filmIconHtml(q.film, 14)}<span>${esc(film.short)}</span>`;
    }
    if (qt) qt.textContent = q.q;
    if (inp) { inp.value = ''; inp.disabled = false; }
    if (btn) { btn.disabled = false; btn.classList.remove('hidden'); }
    if (resBox) resBox.classList.add('hidden');
    if (nextBtn) nextBtn.classList.add('hidden');
  }

  $('bossMinimizeBtn')?.addEventListener('click', () => {
    SFX.click();
    bossMinimized = true;
    $('bossOverlay')?.classList.add('hidden');
    const room = Sync.room;
    if (room && room.boss && room.boss.status === 'active') {
      $('playerBossBanner')?.classList.remove('hidden');
    }
  });
  $('playerBossBanner')?.addEventListener('click', () => {
    SFX.pop();
    bossMinimized = false;
    $('playerBossBanner')?.classList.add('hidden');
    $('bossOverlay')?.classList.remove('hidden');
  });
  $('bossCloseResultBtn')?.addEventListener('click', () => {
    SFX.click();
    if (Sync.room && Sync.room.boss) bossDismissedResultId = Sync.room.boss.id;
    $('bossOverlay')?.classList.add('hidden');
    $('playerBossBanner')?.classList.add('hidden');
  });
  $('bossNextWaveBtn')?.addEventListener('click', () => {
    SFX.pop();
    const room = Sync.room;
    if (!room || !room.boss || room.boss.status !== 'active') return;
    bossWaveNum++;
    loadNextBossWave(room.boss.key);
    $('bossAnswerInput')?.focus();
  });

  $('bossAttackForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    if (bossBusy) return;
    const room = Sync.room;
    const me = room && room.players[myId];
    if (!room || !me || !room.boss || room.boss.status !== 'active' || !currentBossQ) return;
    const inp = $('bossAnswerInput');
    const ans = (inp ? inp.value : '').trim();
    if (!ans) {
      SFX.wrong();
      if (inp) bump(inp, 'shake');
      toast('พิมพ์คำตอบก่อนโจมตีบอสนะ!', 'warn');
      return;
    }

    bossBusy = true;
    try {
      const grade = Grader.grade(ans, currentBossQ);
      const isFever = !!(room.feverId && (room.feverRemainingSec || 0) > 0);
      const hasBoost = !!(me.x2Active || isFever);
      const calc = Game.calcBossDamage(grade.accuracy, hasBoost);
      Sync.sendAnswerStat({ qid: currentBossQ.id, film: currentBossQ.film, acc: grade.accuracy, pass: calc.dmg > 0 });

      const resBox = $('bossHitResult');
      const tierEl = $('bossHitTier');
      const pctEl = $('bossHitPct');
      const barEl = $('bossHitBar');
      const outEl = $('bossHitOutcome');
      const nextBtn = $('bossNextWaveBtn');
      const atkBtn = $('bossAttackBtn');

      if (resBox) resBox.classList.remove('hidden');
      if (tierEl) { tierEl.textContent = calc.dmg > 0 ? calc.tier : 'ป้องกันได้! ลองใหม่!'; tierEl.style.color = calc.dmg > 0 ? (calc.crit ? '#d89e00' : '#26890c') : '#e21b3c'; }
      if (pctEl) { pctEl.textContent = `${grade.accuracy}%`; pctEl.style.color = grade.color; }
      if (barEl) { barEl.style.width = `${grade.accuracy}%`; barEl.style.background = grade.color; }

      if (calc.dmg <= 0) {
        SFX.wrong();
        SFX.announce('bossCounter');
        // บอสสวนกลับทันทีเมื่อตอบพลาด! (-25 แต้ม + แอนิเมชันบอสพุ่งโจมตี + Shockwave!)
        playPlayerBossAction('boss-lunge', 720);
        spawnPlayerBossFx('boss-shockwave-fx', 650);
        const bCard = $('playerBossCard');
        if (bCard) bump(bCard, 'shake');
        let counterRes = null;
        const bossIdNow = room.boss.id;
        bossCounterLocalUntil = Date.now() + 2500;
        await Sync.transact(r => {
          if (!r) return;
          counterRes = Game.applyBossCounter(r, myId, bossIdNow);
          return r;
        });
        const lostTxt = (counterRes && counterRes.loss > 0) ? ` บอสสวนกลับ -${counterRes.loss} แต้ม!` : ' บอสบล็อกไว้ได้!';
        if (outEl) {
          outEl.className = 'rounded-[5px] p-2.5 text-xs sm:text-sm bg-[#e21b3c] text-white font-extrabold';
          outEl.textContent = `ความแม่นยำยังไม่ถึง 35%${lostTxt} ลองอธิบายให้ตรงประเด็นขึ้นแล้วโจมตีใหม่!`;
        }
        return;
      }

      if (inp) inp.disabled = true;
      if (atkBtn) { atkBtn.disabled = true; atkBtn.classList.add('hidden'); }
      if (nextBtn) nextBtn.classList.remove('hidden');

      bossMyLocalDmg += calc.dmg;
      const myDmgEl = $('playerBossMyDmg');
      if (myDmgEl) myDmgEl.textContent = bossMyLocalDmg.toLocaleString();

      spawnPlayerBossDmgPop(calc.dmg, calc.crit);
      if (calc.crit) SFX.zap(); else SFX.correct();

      if (outEl) {
        outEl.className = 'rounded-[5px] p-2.5 text-sm font-extrabold flex items-center justify-between gap-2 ' + (calc.crit ? 'bg-[#d89e00] text-white' : 'bg-[#26890c] text-white');
        outEl.innerHTML = `<span>โจมตีบอสสำเร็จ! (+${calc.pts} แต้มทันที)</span><span class="font-display text-lg font-black shrink-0">-${calc.dmg} HP!</span>`;
      }

      Sync.sendBossHit({
        hitId: uid(),
        bossId: room.boss.id,
        pid: myId,
        dmg: calc.dmg,
        acc: grade.accuracy,
        crit: calc.crit,
        pts: calc.pts,
        usedX2: !!me.x2Active
      });
    } finally {
      bossBusy = false;
    }
  });

  function renderPlayerBoss(room, me) {
    const ov = $('bossOverlay');
    const banner = $('playerBossBanner');
    if (!ov || !banner) return;
    const b = room && room.boss;
    if (!b || !b.id || room.status !== 'playing') {
      ov.classList.add('hidden');
      banner.classList.add('hidden');
      activeBossId = '';
      playerBossArtKey = '';
      bossMinimized = false;
      return;
    }

    const meta = BOSSES[b.key] || BOSSES.dr_glitch;
    const pct = Math.max(0, Math.min(100, Math.round((b.hp / Math.max(1, b.maxHp)) * 100)));
    const serverMyEntry = (b.dmgByPlayer && b.dmgByPlayer[myId]) || (b.topDmg || []).find(x => x.id === myId);
    if (serverMyEntry && serverMyEntry.dmg > bossMyLocalDmg) bossMyLocalDmg = serverMyEntry.dmg;

    if (activeBossId !== b.id) {
      activeBossId = b.id;
      bossMinimized = false;
      bossMyLocalDmg = serverMyEntry ? serverMyEntry.dmg : 0;
      bossWaveNum = 1;
      bossSeenQ.clear();
      playerBossRemMs = Math.max(0, Number(b.remainingSec ?? b.durationSec ?? 90)) * 1000;
      playerBossLastTickAt = Date.now();
      if (b.status === 'active') {
        loadNextBossWave(b.key);
        SFX.drum();
        SFX.announce('bossStart');
        toast(`${heroIconHtml('bossRaid', 20)}<span>บอส ${esc(meta.name)} บุกห้อง! ช่วยกันตอบคำถามปราบด่วน!</span>`, 'error', 3600);
      }
    } else if (b.status === 'active') {
      const incRem = Number(b.remainingSec ?? 0) * 1000;
      if (incRem < playerBossRemMs - 2500 || incRem > playerBossRemMs + 4500) playerBossRemMs = incRem;
    }

    const card = $('playerBossCard');
    const hdr = $('playerBossHeader');
    const isEnraged = b.status === 'active' && pct <= 35;
    if (card) card.style.borderColor = b.status === 'defeated' ? '#facc15' : (isEnraged ? '#fde047' : meta.color);
    if (hdr) {
      hdr.style.background = `radial-gradient(circle at 25% 45%, ${meta.color}77 0%, #1c074a 60%, #10032b 100%)`;
      hdr.style.setProperty('--boss-color', meta.color);
      hdr.style.setProperty('--boss-glow', meta.color + '77');
      hdr.style.setProperty('--boss-spd', isEnraged ? '0.52' : '1');
    }

    const artEl = $('playerBossArt');
    if (artEl && playerBossArtKey !== `${b.key}_${b.status}`) {
      playerBossArtKey = `${b.key}_${b.status}`;
      artEl.innerHTML = b.status === 'defeated'
        ? heroIconHtml('trophy', 88, 'crown-float')
        : bossArtHtml(b.key, 108);
      if (b.status === 'active') playPlayerBossAction('boss-spawn', 660);
    }

    $('playerBossName').textContent = meta.name;
    $('playerBossTitle').textContent = meta.title;
    $('playerBossHpText').textContent = `${Number(b.hp || 0).toLocaleString()} / ${Number(b.maxHp || 0).toLocaleString()}`;
    const hpFill = $('playerBossHpFill');
    if (hpFill) {
      hpFill.style.width = `${pct}%`;
      hpFill.style.setProperty('--boss-color', meta.color);
    }
    $('playerBossMyDmg').textContent = bossMyLocalDmg.toLocaleString();
    const isFever = !!(room.feverId && (room.feverRemainingSec || 0) > 0);
    $('playerBossBoostTag')?.classList.toggle('hidden', !(me.x2Active || isFever));

    $('playerBossBannerText').textContent = `${meta.name} กำลังบุก! แตะเพื่อช่วยกันตี!`;
    $('playerBossBannerHp').textContent = `${pct}% HP`;

    const fightEl = $('bossStepFight');
    const resEl = $('bossStepResult');
    if (b.status === 'active') {
      fightEl?.classList.remove('hidden');
      resEl?.classList.add('hidden');
      $('bossMinimizeBtn')?.classList.remove('hidden');
      if (bossMinimized) {
        ov.classList.add('hidden');
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
        ov.classList.remove('hidden');
      }
    } else {
      banner.classList.add('hidden');
      if (bossDismissedResultId === b.id) {
        ov.classList.add('hidden');
        return;
      }
      fightEl?.classList.add('hidden');
      resEl?.classList.remove('hidden');
      $('bossMinimizeBtn')?.classList.add('hidden');
      $('playerBossTimer').textContent = b.status === 'defeated' ? 'WIN!' : '00:00';

      const iconEl = $('bossResultIcon');
      const titleEl = $('bossResultTitle');
      const descEl = $('bossResultDesc');
      const mvpEl = $('bossResultMvp');

      if (b.status === 'defeated') {
        if (ov.classList.contains('hidden') || !ov.dataset.winConfetti || ov.dataset.winConfetti !== b.id) {
          ov.dataset.winConfetti = b.id;
          SFX.fanfare();
          SFX.announce('bossWin');
          confetti(2800, 120);
        }
        iconEl.innerHTML = heroIconHtml('trophy', 86, 'crown-float');
        titleEl.textContent = `ปราบ ${meta.name} สำเร็จ!`;
        const joined = bossMyLocalDmg > 0;
        const myRank = (b.topDmg || []).findIndex(x => x.id === myId);
        const mvpBonus = [200, 100, 50][myRank] || 0;
        descEl.textContent = joined
          ? `คุณทำดาเมจรวม ${bossMyLocalDmg.toLocaleString()} HP! รับโบนัสร่วมพลัง +${b.coopReward || 300} แต้ม${mvpBonus ? ` + โบนัส MVP #${myRank + 1} (+${mvpBonus} แต้ม!)` : ''} + ไอเทมสุ่ม 1 ชิ้น!`
          : `เพื่อน ๆ ในห้องร่วมพลังปราบบอสสำเร็จแล้ว! รอบหน้ามาร่วมตีชิงโบนัสกันนะ!`;
      } else {
        if (!ov.dataset.failVo || ov.dataset.failVo !== b.id) {
          ov.dataset.failVo = b.id;
          SFX.wrong();
          SFX.announce('bossFail');
        }
        iconEl.innerHTML = bossArtHtml(b.key, 118);
        titleEl.textContent = 'หมดเวลา Raid! บอสหนีไปได้!';
        descEl.textContent = bossMyLocalDmg > 0
          ? `คุณช่วยทำดาเมจ ${bossMyLocalDmg.toLocaleString()} HP รับคะแนนปลอบใจ +50 แต้มแล้ว!`
          : `บอสหนีไปได้โดยเหลือเลือดอีก ${Number(b.hp || 0).toLocaleString()} HP`;
      }

      const medals = ['medal1', 'medal2', 'medal3'];
      const top3 = (b.topDmg || []).slice(0, 3);
      mvpEl.innerHTML = `<div class="text-xs font-extrabold uppercase text-neutral-500">Top 3 Boss Raid MVPs</div>` +
        (top3.length ? top3.map((m, i) => `
          <div class="flex items-center justify-between text-sm font-extrabold text-[#333]">
            <span class="inline-flex items-center gap-1.5">${heroIconHtml(medals[i] || 'trophy', 22)}<span>${esc(m.name)}</span></span>
            <span class="font-display font-black text-[#e21b3c] tabular">${Number(m.dmg || 0).toLocaleString()} DMG</span>
          </div>`).join('') : '<div class="text-xs text-neutral-500 font-bold">ไม่มีผู้ทำดาเมจในรอบนี้</div>');

      ov.classList.remove('hidden');
    }
  }

  // ตัวนับเวลาฝั่งมือถือผู้เล่น (ลื่นไหลทุก 200ms ไม่พึ่งนาฬิกาเครื่องข้ามอุปกรณ์)
  setInterval(() => {
    const room = Sync.room;
    if (!room || !myId) return;
    const now = Date.now();
    if (room.status === 'playing' && playerMatchTotalSec > 0) {
      const dt = playerMatchLastTickAt ? Math.min(1000, now - playerMatchLastTickAt) : 0;
      playerMatchLastTickAt = now;
      playerMatchRemMs = Math.max(0, playerMatchRemMs - dt);
    } else {
      playerMatchLastTickAt = now;
    }

    if (room.status === 'playing' && activeBonusId && !mysteryOpen && room.bonus && room.bonus.id === activeBonusId) {
      const dt = playerBonusLastTickAt ? Math.min(1000, now - playerBonusLastTickAt) : 0;
      playerBonusLastTickAt = now;
      playerBonusRemMs = Math.max(0, playerBonusRemMs - dt);
    } else {
      playerBonusLastTickAt = now;
    }

    if (room.status === 'playing' && playerFeverId && room.feverId === playerFeverId) {
      const dt = playerFeverLastTickAt ? Math.min(1000, now - playerFeverLastTickAt) : 0;
      playerFeverLastTickAt = now;
      playerFeverRemMs = Math.max(0, playerFeverRemMs - dt);
    } else {
      playerFeverLastTickAt = now;
    }

    if (room.status === 'playing' && activeBossId && room.boss && room.boss.id === activeBossId && room.boss.status === 'active') {
      const dt = playerBossLastTickAt ? Math.min(1000, now - playerBossLastTickAt) : 0;
      playerBossLastTickAt = now;
      playerBossRemMs = Math.max(0, playerBossRemMs - dt);
    } else {
      playerBossLastTickAt = now;
    }
    renderPlayerTimers();
  }, 200);

  let playerRafId = 0;
  let queuedPlayerRoom = null;
  function onRoomUpdate(room) {
    if (!room || !myId) return;
    queuedPlayerRoom = room;
    if (playerRafId) return;
    playerRafId = requestAnimationFrame(() => {
      playerRafId = 0;
      const r = queuedPlayerRoom;
      if (r && myId) applyPlayerRoomRender(r);
    });
  }

  function applyPlayerRoomRender(room) {
    if (!room || !myId) return;
    if (room.kicked && room.kicked[myId]) {
      handleKickedByHost();
      return;
    }
    const me = room.players[myId];
    if (!me) {
      // เฉพาะกรณีที่ครูสั่งล้างห้อง/เริ่มรอบใหม่จริง (roundId สูงขึ้น) เท่านั้นจึงกลับหน้าล็อกอิน!
      if ((room.roundId || 1) > joinedRoundId) {
        leaveRoomToLogin(`${uiIconHtml('refresh', 16)}<span>ครูเริ่มเกมรอบใหม่แล้ว! กรุณาใส่ชื่อเข้าร่วมอีกครั้ง</span>`);
        return;
      }
      // หากอยู่รอบเดียวกันแต่แพ็กเก็ตชั่วคราวไม่มีชื่อเรา -> ซ่อมตัวเองอัตโนมัติ (ไม่เด้งออก!)
      if (myLastSnapshot && Date.now() - lastHealAt > 1500) {
        lastHealAt = Date.now();
        const backup = Object.assign({}, myLastSnapshot, {
          roundId: room.roundId || joinedRoundId,
          rev: (myLastSnapshot.rev || 0) + 1,
          updatedAt: Math.max((myLastSnapshot.updatedAt || 0) + 1, Date.now())
        });
        Sync.transact(r => {
          if (r && !r.players[myId] && (r.roundId || 1) <= joinedRoundId) {
            r.players[myId] = backup;
          }
          return r;
        });
      }
      return;
    }

    // อัปเดต snapshot และเซฟ Session ลง localStorage เฉพาะเมื่อข้อมูลเราเปลี่ยนจริง (ลดการเขียนดิสก์รัวบนมือถือ!)
    joinedRoundId = Math.max(joinedRoundId, room.roundId || 1);
    const meSig = `${me.rev || 0}|${me.hostRev || 0}|${me.score}|${me.updatedAt}`;
    if (!myLastSnapshot || myLastSnapshot._sig !== meSig) {
      myLastSnapshot = JSON.parse(JSON.stringify(me));
      myLastSnapshot._sig = meSig;
      savePlayerSession(room.code, myId, joinedRoundId, me);
    }

    // อัปเดตเวลาเกมจาก Host แบบไม่ดีดย้อนหลัง (ยึด timerEpoch และดึงลงเฉพาะตอนเวลาล้าหลัง)
    playerMatchTotalSec = Number(room.timerTotalSec || 0);
    if (playerMatchTotalSec > 0) {
      const incomingRem = Number(room.timerRemainingMs || 0);
      const incEpoch = Number(room.timerEpoch || 1);
      const epochChanged = !playerMatchSyncedOnce || incEpoch !== playerTimerEpoch;
      if (epochChanged || room.status !== 'playing') {
        playerMatchRemMs = incomingRem;
        playerTimerEpoch = incEpoch;
        playerMatchSyncedOnce = true;
      } else if (incomingRem < playerMatchRemMs - 1500 || incomingRem > playerMatchRemMs + 4500) {
        playerMatchRemMs = incomingRem;
      }
      playerMatchLastTickAt = Date.now();
    } else {
      playerMatchSyncedOnce = false;
    }

    // ซิงก์ช่วง FEVER TIME x2 จาก Host แบบไม่พึ่งนาฬิกาเครื่องข้ามอุปกรณ์
    if (room.feverId && (room.feverRemainingSec || 0) > 0 && room.status !== 'ended') {
      const incRem = Number(room.feverRemainingSec) * 1000;
      if (playerFeverId !== room.feverId) {
        playerFeverId = room.feverId;
        playerFeverRemMs = incRem;
        playerFeverLastTickAt = Date.now();
        SFX.fanfare();
        SFX.announce('fever');
        toast(`${heroIconHtml('feverBolt', 20)}<span>FEVER TIME! ตอบการ์ดได้คะแนน x2 ทั้งห้อง!</span>`, 'error', 3400);
      } else if (incRem < playerFeverRemMs - 2500 || incRem > playerFeverRemMs + 4500) {
        playerFeverRemMs = incRem;
      }
    } else {
      playerFeverId = '';
      playerFeverRemMs = 0;
    }
    renderPlayerTimers();

    const ranked = Game.ranking(room);
    const rankIdx = ranked.findIndex(p => p.id === myId);

    if (me.photoBlocked && !wasPhotoBlocked) {
      wasPhotoBlocked = true;
      SQA_PHOTOS.del(myId);
      toast(`${uiIconHtml('shield', 16)}<span>ครูซ่อนรูปโปรไฟล์ของคุณแล้ว (สลับกลับเป็นตัวละครมาสคอต)</span>`, 'warn', 3400);
    } else if (!me.photoBlocked && wasPhotoBlocked) {
      wasPhotoBlocked = false;
      if (myCustomPhoto) {
        SQA_PHOTOS.set(myId, myCustomPhoto);
        Sync.sendAvatar(myId, myCustomPhoto);
      }
    }

    const myAvSig = `${me.avatar}_${!me.photoBlocked && SQA_PHOTOS.has(myId) ? 1 : 0}_${me.photoBlocked ? 1 : 0}`;
    if (el.hdrAvatar.dataset.avIdx !== myAvSig) {
      el.hdrAvatar.dataset.avIdx = myAvSig;
      el.hdrAvatar.innerHTML = avatarHtml(me.avatar, 36, '', me.photoBlocked ? '' : myId);
    }
    el.hdrName.textContent = me.name;
    const hdrTeamPill = $('hdrTeamPill');
    if (hdrTeamPill) {
      const tSig = room.teamMode ? (me.team || '') : '';
      if (hdrTeamPill.dataset.t !== tSig) {
        hdrTeamPill.dataset.t = tSig;
        hdrTeamPill.innerHTML = tSig
          ? `<span class="inline-flex items-center gap-0.5">${teamBadgeHtml(tSig, true)}<span class="text-[9px] font-black text-neutral-500">▾</span></span>`
          : '';
      }
    }
    if (prevTeam && me.team && prevTeam !== me.team && TEAMS[me.team]) {
      toast(`${uiIconHtml('users', 16)}<span>ย้ายมาอยู่ ${esc(TEAMS[me.team].full)} แล้ว!</span>`, 'info', 2600);
    }
    prevTeam = me.team || '';

    const isUnifiedTeam = !!(room.teamMode && me.team && TEAMS[me.team]);
    const activeTeams = isUnifiedTeam ? Game.activeTeamRanking(room) : [];
    const myTeamRankIdx = isUnifiedTeam ? activeTeams.findIndex(x => x.key === me.team) : -1;
    const myTeamStat = myTeamRankIdx >= 0 ? activeTeams[myTeamRankIdx] : null;
    const displayScore = (isUnifiedTeam && myTeamStat) ? myTeamStat.score : me.score;

    const gameTeamCard = $('gameTeamCard');
    if (gameTeamCard) {
      if (!isUnifiedTeam) {
        gameTeamCard.classList.add('hidden');
        gameTeamCard.dataset.sig = '';
      } else {
        const t = TEAMS[me.team];
        const mates = myTeamStat ? myTeamStat.memberList : [];
        const startedScoring = (me.score || 0) > 0 || (me.answeredCount || 0) > 0 || Object.keys(me.answered || {}).length > 0;
        const canSwitch = room.status === 'lobby' || !startedScoring;
        const mateNames = mates.map(m => esc(m.name)).join(' • ');
        const sig = `${me.team}|${myTeamRankIdx}|${displayScore}|${mates.map(m => m.id + ':' + m.name).join(',')}|${canSwitch ? 1 : 0}`;
        gameTeamCard.classList.remove('hidden');
        if (gameTeamCard.dataset.sig !== sig) {
          gameTeamCard.dataset.sig = sig;
          gameTeamCard.style.borderLeftColor = t.color;
          const cap = Game.MAX_TEAM_SIZE || 5;
          gameTeamCard.innerHTML = `
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                ${teamBadgeHtml(me.team, true)}
                <div class="min-w-0">
                  <div class="font-display font-black text-xs sm:text-sm text-[#333] truncate">${esc(t.full)} • อันดับทีม #${myTeamRankIdx + 1}</div>
                  <div class="text-[10px] font-bold text-neutral-500 truncate">คะแนนทีม ${displayScore.toLocaleString()} แต้ม • ${mates.length}/${cap} คน (${mateNames})</div>
                </div>
              </div>
              <button type="button" data-open-team-modal="1" class="px-2.5 py-1.5 rounded-[5px] border border-neutral-300 bg-neutral-100 hover:bg-neutral-200 text-[#333] font-display font-extrabold text-[11px] shrink-0 whitespace-nowrap">
                ${canSwitch ? 'เปลี่ยนทีม' : 'ดูสมาชิก'}
              </button>
            </div>`;
        }
      }
    }

    renderPlayerTeamModal();
    el.hdrRoom.textContent = room.code;
    const hdrScoreLabel = $('hdrScoreLabel');
    if (hdrScoreLabel) hdrScoreLabel.classList.toggle('hidden', !isUnifiedTeam);
    el.hdrRank.textContent = isUnifiedTeam
      ? `ทีม #${myTeamRankIdx + 1}/${Math.max(1, activeTeams.length)}`
      : `#${rankIdx + 1}/${ranked.length}`;
    el.hdrScore.textContent = displayScore.toLocaleString();

    if (prevDisplayScore !== null && displayScore !== prevDisplayScore) {
      bump(el.hdrScore);
    }
    if (prevScore !== null && me.score < prevScore && Date.now() >= bossCounterLocalUntil) {
      SFX.stolen();
      const isBossZap = (me.zappedAt || 0) > prevZappedAt && Object.values(BOSSES || {}).some(b => b.name === me.zappedBy);
      if (isBossZap) {
        toast(`${heroIconHtml('bossRaid', 20)}<span>บอส ${esc(me.zappedBy)} ฟาดสายฟ้าลดแต้ม -${prevScore - me.score} แต้ม!</span>`, 'error', 3400);
      } else {
        toast(`${itemIconHtml('steal', 18)}<span>${isUnifiedTeam ? 'ทีมโดนลดแต้มไป' : 'โดนลดแต้มไป'} ${prevScore - me.score} แต้ม!</span>`, 'error', 3200);
      }
    }
    prevDisplayScore = displayScore;
    const curShields = me.items?.shield || 0;
    const curItemTotal = ITEM_KEYS.reduce((acc, k) => acc + (Number(me.items?.[k]) || 0), 0);
    const curHostRev = Number(me.hostRev || 0);
    if (prevShields !== null && curShields < prevShields) {
      SFX.block();
      toast(`${itemIconHtml('shield', 18)}<span>โล่ป้องกันช่วยสกัดการโจมตีไว้ได้!</span>`, 'info', 3200);
    }

    const feedEntries = Object.values(room.feed || {}).sort((a, b) => (a.t || 0) - (b.t || 0));
    if (!playerFeedInit) {
      playerFeedInit = true;
      feedEntries.forEach(fe => { if (fe && fe.id) seenPlayerFeedIds.add(fe.id); });
    } else {
      feedEntries.forEach(fe => {
        if (!fe || !fe.id || seenPlayerFeedIds.has(fe.id)) return;
        seenPlayerFeedIds.add(fe.id);
        if (seenPlayerFeedIds.size > 120) {
          const first = seenPlayerFeedIds.values().next().value;
          seenPlayerFeedIds.delete(first);
        }
        if (fe.type === 'giftAll' && !me.selfieLocked) {
          SFX.item();
          toast(`${heroIconHtml('giftBox', 20)}<span>ฝนไอเทมจากครู! รับไอเทมสุ่มเข้ากระเป๋าแล้ว!</span>`, 'success', 3200);
        } else if (fe.type === 'underdog' && prevScore !== null && me.score >= prevScore + 150 && !me.selfieLocked) {
          SFX.item();
          toast(`${heroIconHtml('rocketBoost', 20)}<span>พลังฮึดท้ายตาราง! รับฟรี +${me.score - prevScore} แต้ม + ไอเทมโจมตี!</span>`, 'success', 3600);
        }
      });
    }

    prevScore = me.score;
    prevShields = curShields;
    prevHostRev = curHostRev;
    prevItemTotal = curItemTotal;

    const buffSig = `${me.streak || 0}|${me.x2Active ? 1 : 0}|${curShields}`;
    if (buffSig !== lastBuffSig) {
      lastBuffSig = buffSig;
      const pills = [];
      if ((me.streak || 0) >= 2) pills.push(`<span class="px-2.5 py-1 rounded-[5px] bg-[#f97316] text-white font-extrabold text-xs inline-flex items-center gap-1 shadow">${uiIconHtml('flameMini', 14, 'text-[#fde047]')}<span>ไฟลุก! คอมโบ ${me.streak} ข้อติด</span></span>`);
      if (me.x2Active) pills.push(`<span class="px-2.5 py-1 rounded-[5px] bg-[#d89e00] text-white font-extrabold text-xs inline-flex items-center gap-1 shadow">${itemIconHtml('x2', 15)}<span>คูณสองพร้อมทำงาน (ข้อถัดไป x2)</span></span>`);
      if (curShields > 0) pills.push(`<span class="px-2.5 py-1 rounded-[5px] bg-[#1368ce] text-white font-extrabold text-xs inline-flex items-center gap-1 shadow">${itemIconHtml('shield', 15)}<span>โล่ป้องกัน x${curShields}</span></span>`);
      el.buffPills.innerHTML = pills.join('');
      el.buffPills.classList.toggle('hidden', pills.length === 0);
    }

    const doneKeys = Object.keys(me.answered || {}).sort().join(',');
    const doneCount = Math.max(Number(me.answeredCount || 0), Object.keys(me.answered || {}).length);
    el.progressText.textContent = `${doneCount} / ${QUESTIONS.length} การ์ด`;
    if (doneKeys !== lastRenderedCardsKey) {
      lastRenderedCardsKey = doneKeys;
      el.allCardsGrid.innerHTML = QUESTIONS.map(q => {
        const c = COLORS[q.color];
        const done = !!me.answered[q.id];
        return `<button type="button" data-card-pick="${q.id}"
          class="py-1.5 rounded-[4px] text-[11px] font-display font-black transition ${done ? 'opacity-40 ring-2 ring-white' : 'hover:brightness-110'}"
          style="background:${c.bg};color:${c.text}">${q.id}${done ? '✓' : ''}</button>`;
      }).join('');
      el.allCardsGrid.querySelectorAll('[data-card-pick]').forEach(b => {
        b.addEventListener('click', () => openQuestion(b.dataset.cardPick));
      });
    }

    const dockKey = JSON.stringify(me.items) + '|' + (me.x2Active ? '1' : '0');
    if (dockKey !== lastRenderedDockKey) {
      lastRenderedDockKey = dockKey;
      renderItemDock(me);
    }

    if (me.frozen && room.status === 'playing' && !wasFrozen) {
      wasFrozen = true;
      iceHits = 0;
      for (let i = 1; i <= 5; i++) $('crack' + i).classList.remove('on');
      el.frozenByText.textContent = me.frozenBy || 'เพื่อน';
      el.iceLeftText.textContent = String(Game.cfg.freezeHits);
      el.iceOverlay.classList.remove('hidden', 'shatter-out');
      SFX.freeze();
      SFX.announce('freeze', { a: me.frozenBy || 'เพื่อน', b: me.name });
    } else if ((!me.frozen || room.status !== 'playing') && wasFrozen) {
      wasFrozen = false;
      el.iceOverlay.classList.add('hidden');
    }

    // ตรวจสถานะโดนระเบิดหมอกควัน
    if (me.blinded && room.status === 'playing' && !wasBlinded) {
      wasBlinded = true;
      blindWipes = 0;
      for (let i = 1; i <= 6; i++) {
        const c = $('smokeCloud' + i);
        if (c) { c.style.opacity = '0.9'; c.style.transform = 'scale(1)'; }
      }
      el.blindedByText.textContent = me.blindedBy || 'เพื่อน';
      el.blindLeftText.textContent = String(Game.cfg.blindWipes);
      el.blindOverlay.classList.remove('hidden', 'shatter-out');
      SFX.splat();
      SFX.announce('blind', { a: me.blindedBy || 'เพื่อน', b: me.name });
    } else if ((!me.blinded || room.status !== 'playing') && wasBlinded) {
      wasBlinded = false;
      el.blindOverlay.classList.add('hidden');
    }

    // ตรวจสถานะโดนไวรัสจอตีลังกา 180° (รองรับทั้งหน้าปกติและหน้าสู้บอส!)
    if (me.flipped && room.status === 'playing' && !wasFlipped) {
      wasFlipped = true;
      flipRepairs = 0;
      el.flippedByText.textContent = me.flippedBy || 'เพื่อน';
      el.flipLeftText.textContent = String(Game.cfg.flipRepairs);
      el.gameView.classList.add('flipped-screen');
      $('playerBossCard')?.classList.add('flipped-screen');
      el.flipOverlay.classList.remove('hidden');
      SFX.dizzy();
      SFX.announce('flip', { a: me.flippedBy || 'เพื่อน', b: me.name });
    } else if ((!me.flipped || room.status !== 'playing') && wasFlipped) {
      wasFlipped = false;
      el.gameView.classList.remove('flipped-screen');
      $('playerBossCard')?.classList.remove('flipped-screen');
      el.flipOverlay.classList.add('hidden');
    }

    // ตรวจสถานะโดนสั่งถ่ายรูปหน้าตลกส่งให้ครูอนุมัติ (Selfie Lock)
    if (me.selfieLocked && room.status === 'playing') {
      el.selfieByText.textContent = me.selfieFrom || 'เพื่อน';
      el.selfieOverlay.classList.remove('hidden');
      if (!wasSelfieLocked) {
        wasSelfieLocked = true;
        prevSelfieStatus = me.selfieStatus || 'waiting_photo';
        SFX.shutter();
        SFX.announce('selfie', { a: me.selfieFrom || 'เพื่อน', b: me.name });
        if (me.selfieStatus === 'pending_review') {
          stopSelfieCamera();
          el.selfieStepCamera.classList.add('hidden');
          el.selfieStepWaiting.classList.remove('hidden');
          const preview = localSubmittedSelfieUrl || (me.selfiePhoto && me.selfiePhoto.startsWith('data:') ? me.selfiePhoto : '');
          if (preview) el.selfieWaitingImg.src = preview;
        } else {
          startSelfieCamera();
        }
      } else if (me.selfieStatus !== prevSelfieStatus) {
        if (me.selfieStatus === 'pending_review') {
          stopSelfieCamera();
          el.selfieStepCamera.classList.add('hidden');
          el.selfieStepWaiting.classList.remove('hidden');
          const preview = localSubmittedSelfieUrl || (me.selfiePhoto && me.selfiePhoto.startsWith('data:') ? me.selfiePhoto : '');
          if (preview) el.selfieWaitingImg.src = preview;
        } else if (me.selfieStatus === 'waiting_photo' && prevSelfieStatus === 'pending_review') {
          SFX.wrong();
          toast(`${heroIconHtml('funnyFace', 18)}<span>ครูบอกว่ายังไม่ตลกพอ! ทำหน้าให้ฮากว่านี้แล้วถ่ายส่งใหม่!</span>`, 'error', 3600);
          startSelfieCamera();
        }
        prevSelfieStatus = me.selfieStatus;
      }
    } else if ((!me.selfieLocked || room.status !== 'playing') && wasSelfieLocked) {
      wasSelfieLocked = false;
      prevSelfieStatus = '';
      stopSelfieCamera();
      el.selfieOverlay.classList.add('hidden');
      if (room.status === 'playing') {
        SFX.correct();
        SFX.announce('selfieApproved', { a: me.name });
        toast(`${uiIconHtml('check', 16)}<span>ครูอนุญาตแล้ว! ลุยตอบคำถามต่อได้เลย!</span>`, 'success', 3200);
      }
    }

    // ตรวจสถานะโดนสายฟ้าฟาด
    if ((me.zappedAt || 0) > prevZappedAt && prevZappedAt > 0) {
      SFX.zap();
      el.gameView.classList.remove('zap-flash');
      void el.gameView.offsetWidth;
      el.gameView.classList.add('zap-flash');
      const bCard = $('playerBossCard');
      if (bCard) {
        bCard.classList.remove('zap-flash');
        void bCard.offsetWidth;
        bCard.classList.add('zap-flash');
      }
      SFX.announce('zap', { a: me.zappedBy || 'เพื่อน', b: me.name, pts: Game.cfg.zapAmount });
    }
    prevZappedAt = me.zappedAt || Date.now();

    const lobbyReactBar = `
      <div class="pt-2 border-t border-neutral-200 mt-2">
        <div class="text-[11px] font-extrabold text-neutral-500 mb-1.5">ระหว่างรอ กดส่งสติกเกอร์เชียร์ขึ้นจอใหญ่ครูได้นะ!</div>
        <div class="flex items-center justify-center gap-2">
          <button type="button" data-react="fire" class="btn-3d k-btn-red w-12 h-11 grid place-items-center">${heroIconHtml('reactFire', 28)}</button>
          <button type="button" data-react="laugh" class="btn-3d k-btn-yellow w-12 h-11 grid place-items-center">${heroIconHtml('reactLaugh', 28)}</button>
          <button type="button" data-react="clap" class="btn-3d k-btn-green w-12 h-11 grid place-items-center">${heroIconHtml('reactClap', 28)}</button>
          <button type="button" data-react="shock" class="btn-3d k-btn-blue w-12 h-11 grid place-items-center">${heroIconHtml('reactShock', 28)}</button>
        </div>
      </div>`;

    if (room.status === 'lobby') {
      const myTeamObj = (room.teamMode && me.team && TEAMS[me.team]) ? TEAMS[me.team] : null;
      const myMates = myTeamObj ? Object.values(room.players || {}).filter(p => p.team === me.team) : [];
      const lobbySig = `lobby|${ranked.length}|${me.name}|${me.avatar}|${me.photoBlocked ? 1 : 0}|${SQA_PHOTOS.has(myId) ? 1 : 0}|${room.teamMode ? 1 : 0}|${me.team || ''}|${myMates.map(m => m.name).join(',')}`;
      if (lastStateOverlaySig !== lobbySig) {
        lastStateOverlaySig = lobbySig;
        el.stateIcon.innerHTML = heroIconHtml('party', 80);
        el.stateTitle.textContent = "You're in! เข้าห้องแล้ว!";
        el.stateDesc.textContent = `เห็นชื่อของคุณบนหน้าจอครูไหม? รอครูกดเริ่มเกมสักครู่ (${ranked.length} คนในห้อง)`;
        const lobbyTeamBar = room.teamMode ? `
          <div class="pt-2 border-t border-neutral-200 mt-2 space-y-1.5">
            <div class="text-[11px] font-bold text-neutral-600">
              ${myTeamObj ? `สมาชิกทีม (${myMates.length}/${Game.MAX_TEAM_SIZE || 5}): ${myMates.map(m => esc(m.name)).join(' • ')}` : 'โหมดแบ่งทีม 25 ทีม (ทีมละไม่เกิน 5 คน)'}
            </div>
            <button type="button" data-open-team-modal="1" class="btn-3d k-btn-blue px-4 py-2 text-xs inline-flex items-center gap-1.5">
              ${uiIconHtml('users', 13)}<span>เลือกทีม / เปลี่ยนทีม (25 ทีม)</span>
            </button>
          </div>` : '';
        el.stateExtra.innerHTML = `<div class="inline-flex items-center gap-2.5 px-4 py-2 rounded-[8px] bg-[#241f35] text-white font-black text-base shadow">${avatarHtml(me.avatar, 36, '', me.photoBlocked ? '' : myId)}<span>${esc(me.name)}</span>${room.teamMode && me.team ? teamBadgeHtml(me.team, true) : ''}</div>${lobbyTeamBar}${lobbyReactBar}`;
      }
      el.stateOverlay.classList.remove('hidden');
    } else if (room.status === 'paused') {
      if (lastStateOverlaySig !== 'paused') {
        lastStateOverlaySig = 'paused';
        el.stateIcon.innerHTML = heroIconHtml('pauseIcon', 76);
        el.stateTitle.textContent = 'เกมหยุดชั่วคราว';
        el.stateDesc.textContent = 'เงยหน้าดูหน้าจอครูสักครู่นะ เดี๋ยวกลับมาลุยต่อ!';
        el.stateExtra.innerHTML = lobbyReactBar;
      }
      el.stateOverlay.classList.remove('hidden');
    } else if (room.status === 'ended') {
      clearPlayerSession(roomCode);
      const topMedals = ['medal1', 'medal2', 'medal3'];
      if (isUnifiedTeam) {
        const endSig = `end_t|${myTeamRankIdx}|${displayScore}|${activeTeams.slice(0, 3).map(t => t.key + ':' + t.score).join(',')}`;
        if (lastStateOverlaySig !== endSig) {
          lastStateOverlaySig = endSig;
          const endHero = myTeamRankIdx === 0 ? 'medal1' : (myTeamRankIdx === 1 ? 'medal2' : (myTeamRankIdx === 2 ? 'medal3' : 'finishFlag'));
          const myTeamObj = TEAMS[me.team];
          el.stateIcon.innerHTML = heroIconHtml(endHero, 86);
          el.stateTitle.textContent = `ทีมของคุณได้อันดับ #${myTeamRankIdx + 1}`;
          el.stateDesc.textContent = `${myTeamObj.full} • คะแนนรวมทีม ${displayScore.toLocaleString()} แต้ม`;
          el.stateExtra.innerHTML = `
            <div class="bg-neutral-100 rounded-[6px] p-3 text-left space-y-1.5 mb-3">
              <div class="text-xs font-extrabold uppercase text-neutral-500">Podium Top 3 ทีม (คะแนนรวมทีม)</div>
              ${activeTeams.slice(0, 3).map((t, i) => `
                <div class="flex items-center justify-between gap-2 text-sm font-extrabold text-[#333] ${t.key === me.team ? 'bg-[#fef9c3] px-2 py-1 rounded-[4px]' : ''}">
                  <span class="inline-flex items-center gap-1.5 min-w-0">${heroIconHtml(topMedals[i], 22)}${teamBadgeHtml(t.key, true)}<span class="truncate">${esc(t.codename)}</span></span>
                  <span class="font-display font-black tabular shrink-0">${t.score.toLocaleString()}</span>
                </div>`).join('')}
            </div>
            <button id="endLeaveBtn" type="button" class="btn-3d k-btn-green w-full py-3.5 text-base inline-flex items-center justify-center gap-2">
              ${uiIconHtml('refresh', 17)}<span>ออกจากห้อง / เล่นรอบใหม่</span>
            </button>`;
          const endBtn = $('endLeaveBtn');
          if (endBtn) endBtn.addEventListener('click', () => { SFX.click(); leaveRoomToLogin(); });
        }
      } else {
        const endSig = `end_s|${rankIdx}|${me.score}|${ranked.slice(0, 3).map(p => p.id + ':' + p.score).join(',')}`;
        if (lastStateOverlaySig !== endSig) {
          lastStateOverlaySig = endSig;
          const endHero = rankIdx === 0 ? 'medal1' : (rankIdx === 1 ? 'medal2' : (rankIdx === 2 ? 'medal3' : 'finishFlag'));
          el.stateIcon.innerHTML = heroIconHtml(endHero, 86);
          el.stateTitle.textContent = `ได้อันดับ #${rankIdx + 1}`;
          el.stateDesc.textContent = `คะแนนรวมของคุณคือ ${me.score.toLocaleString()} แต้ม`;
          el.stateExtra.innerHTML = `
            <div class="bg-neutral-100 rounded-[6px] p-3 text-left space-y-1.5 mb-3">
              <div class="text-xs font-extrabold uppercase text-neutral-500">Podium Top 3</div>
              ${ranked.slice(0, 3).map((p, i) => `
                <div class="flex items-center justify-between text-sm font-extrabold text-[#333]">
                  <span class="inline-flex items-center gap-1.5">${heroIconHtml(topMedals[i], 22)}<span>#${i + 1} ${esc(p.name)}</span></span>
                  <span class="tabular">${p.score.toLocaleString()}</span>
                </div>`).join('')}
            </div>
            <button id="endLeaveBtn" type="button" class="btn-3d k-btn-green w-full py-3.5 text-base inline-flex items-center justify-center gap-2">
              ${uiIconHtml('refresh', 17)}<span>ออกจากห้อง / เล่นรอบใหม่</span>
            </button>`;
          const endBtn = $('endLeaveBtn');
          if (endBtn) endBtn.addEventListener('click', () => { SFX.click(); leaveRoomToLogin(); });
        }
      }
      el.stateOverlay.classList.remove('hidden');
    } else {
      lastStateOverlaySig = '';
      el.stateOverlay.classList.add('hidden');
      if (pendingCard) {
        const c = pendingCard;
        pendingCard = null;
        openQuestion(c);
      }
    }

    // เพลงประกอบตามสถานะเกม (เปิดเพลงทันทีตั้งแต่เข้าหน้าเว็บ/Lobby และเปลี่ยนเพลงเร้าใจเมื่อมีบอส โจทย์โบนัส หรือ Fever!)
    if (room.status === 'ended') {
      SFX.startBgm('podium');
    } else if (room.status === 'paused') {
      SFX.stopBgm();
    } else if (room.boss && room.boss.status === 'active') {
      SFX.startBgm('boss');
    } else if (room.bonus) {
      SFX.startBgm('bonus');
    } else if (room.feverId && (room.feverRemainingSec || 0) > 0) {
      SFX.startBgm('fever');
    } else {
      SFX.startBgm('play');
    }

    renderPlayerBoss(room, me);

    if (!mysteryOpen) {
      if (room.status === 'playing' && room.bonus && !(room.bonus.answered || {})[myId]) {
        const bq = BONUS_MAP[room.bonus.qid];
        if (bq && activeBonusId !== room.bonus.id) {
          activeBonusId = room.bonus.id;
          const durSec = Number(room.bonus.durationSec || bq.sec || 20);
          const remSec = Number(room.bonus.remainingSec ?? durSec);
          playerBonusDurMs = durSec * 1000;
          playerBonusRemMs = Math.min(durSec, Math.max(1, remSec)) * 1000;
          playerBonusLastTickAt = Date.now();
          bonusExpiredLocal = false;

          const f = FILMS[bq.film];
          el.bonusOverlayDurBadge.innerHTML = `${uiIconHtml('clock', 12)}<span>${durSec} วินาที</span>`;
          el.bonusOverlayFilm.innerHTML = `${filmIconHtml(bq.film, 16)}<span>${esc(f.short)}</span>`;
          el.bonusOverlayQ.textContent = bq.q;
          el.bonusNeedPct.textContent = String(Game.cfg.bonusPassThreshold);
          el.bonusInput.value = '';
          if (el.bonusSubmitBtn) {
            el.bonusSubmitBtn.disabled = false;
            el.bonusSubmitBtn.innerHTML = `${heroIconHtml('giftBox', 22)}<span>ส่งคำตอบโบนัส!</span>`;
          }
          el.bonusGradeBox.classList.add('hidden');
          el.bonusStepBox.classList.add('hidden');
          el.bonusStepQ.classList.remove('hidden');
          el.bonusOverlay.classList.remove('hidden');
          renderPlayerTimers();
          SFX.bonus();
          SFX.announce('bonus');
        }
      } else {
        activeBonusId = null;
        bonusExpiredLocal = false;
        el.bonusOverlay.classList.add('hidden');
      }
    }
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    $('playerAudioBar')?.classList.add('hidden');
    $('playerTeamModal')?.classList.add('hidden');
    el.targetModal?.classList.add('hidden');
    $('audioMixerModal')?.classList.add('hidden');
  });

  refreshIcons();
  renderLoginTeamPicker();
  tryRestoreSession().then(() => {
    if (!myId) {
      renderLoginTeamPicker();
      scheduleLoginRoomPeek(50);
    }
  });
})();
