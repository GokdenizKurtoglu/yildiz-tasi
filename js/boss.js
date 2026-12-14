'use strict';
/* Yıldız Taşı: boss savaşı. Çavuş Duman: yere vurur (şok dalgası), takviye çağırır, sis topu yağdırır, sıçrayıp ezer. */

SONGS.boss = {
  bpm: 152, lead: [69, 69, 72, 69, 74, 72, 69, 67, 69, 69, 72, 74, 76, 74, 72, 74, 69, 69, 72, 69, 74, 72, 69, 67, 65, 67, 69, 72, 69, 0, 69, 0],
  bass: [45, 0, 45, 45, 45, 0, 45, 45, 41, 0, 41, 41, 43, 0, 43, 43, 45, 0, 45, 45, 45, 0, 45, 45, 41, 0, 43, 0, 45, 45, 45, 0],
};
SONGS.magara = {
  bpm: 96, lead: [64, 0, 67, 0, 71, 0, 69, 67, 64, 0, 0, 0, 62, 0, 64, 0, 67, 0, 69, 0, 71, 72, 71, 69, 67, 0, 64, 0, 0, 0, 0, 0],
  bass: [40, 0, 0, 0, 47, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0, 40, 0, 0, 0, 47, 0, 0, 0, 38, 0, 0, 0, 40, 0, 0, 0],
};

const BOSS_LINES = {
  start: [['duman', 'DUR! KİM VAR ORADA?! TEK SIRA OLUN! HİZAYA GELİN!'], ['eftu', 'Biz dört kişiyiz, tek sıra çok uzun olur.'], ['duman', 'İTİRAZ YOK! HÜCUM!']],
  stomp: [['duman', 'SELAM DUR!'], ['duman', 'YERE YAT! ...Yani siz yatın, ben zıplıyorum!'], ['duman', 'ADIM MARŞ!']],
  summon: [['duman', 'TAKVİYE! Sis birlikleri, toplanın!'], ['duman', 'Er Pus! Er Pus! ...Hepsinin adı Pus, karışıyor.']],
  spray: [['duman', 'SİS YAĞMURU! Şemsiyeniz var mı? YOK! HAHAHA!']],
  leap: [['duman', 'PARAŞÜTSÜZ ATLAYIŞ!'], ['duman', 'Bunu eğitimde öğrenmiştim! ...Yarısını.']],
  half: [['duman', 'Bu... bu acıttı! Askeri raporuma yazacağım!'], ['mete', 'Pardon Çavuş! Ama sen başlattın!']],
  low: [['duman', 'Komutanım! Takviye istiyorum! ...Komutanım? Telsiz kapalı mı?'], ['esref', 'Telsizlerin hepsi bizde. Bilimsel bir avantaj.']],
  hurt: [['duman', 'AH! Terlik! Annem de böyle atardı!'], ['duman', 'Bu kural dışı! Terlik askeri bir silah değil!'], ['duman', 'Islandım! Sis ıslanınca kabarır, bilmiyor muydunuz?!']],
  win: [['duman', 'Ben... yenildim... Sis birliklerim... dağıldı...'], ['goko', 'Başardık! Parça orada!']],
};

class Boss {
  constructor(P, x, y) {
    this.boss = true; this.type = 'B'; this.w = 34; this.h = 30;
    this.x = x - 9; this.y = y + TS - this.h; this.vx = 0; this.vy = 0; this.dir = -1;
    this.maxhp = 56; this.hp = 56; this.alive = true; this.dying = 0; this.t = 0;
    this.state = 'wait'; this.st = 0; this.flash = 0; this.iframe = 0; this.face = 0; this.kx = 0;
    this.waves = []; this.phase = 1; this.next = 90; this.saidHalf = false; this.saidLow = false;
    const lock = P.lv.D.lockCol ?? Math.floor(x / TS) - 16;
    this.lockCol = lock; this.minX = (lock + 1) * TS; this.maxX = this.minX + 21 * TS;
  }
  say(P, key) { const pool = BOSS_LINES[key]; P.queue([pool[(Math.random() * pool.length) | 0]]); }
  setGate(P, closed) {
    const L = P.lv;
    for (let y = 0; y < L.h; y++) if (L.grid[y][this.lockCol] === ':' || L.grid[y][this.lockCol] === '|') L.grid[y][this.lockCol] = closed ? '|' : ':';
    Sound.sfx('gate');
  }
  update(L, P) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.iframe > 0) this.iframe--;
    const p = P.p, dx = p.x + p.w / 2 - (this.x + this.w / 2);
    for (const w of this.waves) {
      w.x += w.dir * 2.3; w.t--;
      if (w.t % 4 === 0) P.parts.push({ x: w.x, y: w.y - 2, vx: 0, vy: -0.8, life: 14, col: '#e6e1fa', sz: 2 });
      if (!p.dead && p.onGround && Math.abs(p.x + p.w / 2 - w.x) < 8 && Math.abs(p.y + p.h - w.y) < 6) p.hurt(P);
      if (w.x < this.minX || w.x > this.maxX) w.t = 0;
    }
    this.waves = this.waves.filter(w => w.t > 0);
    if (this.state === 'dead') return;
    if (this.state === 'defeat') {
      this.st++; this.face = 2;
      if (this.st % 6 === 0) { P.burst(this.x + Math.random() * this.w, this.y + Math.random() * this.h, '#e6e1fa', 8, 2); Sound.sfx('stomp'); }
      if (this.st === 150) {
        this.state = 'dead'; this.alive = false; this.dying = 0;
        P.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 40, 3); P.shake = 10;
        L.goal = { type: 'shard', x: Math.round((this.minX + this.maxX) / 2 / TS) * TS, y: 8 * TS, w: 16, h: 16 };
        L.npcs.push({ x: this.x + 8, y: this.y + this.h - 16, id: 'duman' });
        this.setGate(P, false); Music.play('magara');
      }
      return;
    }
    if (this.state === 'wait') {
      if (Math.abs(dx) < 150 && p.x > this.minX) {
        this.state = 'walk'; this.setGate(P, true); Music.play('boss'); Sound.sfx('boss'); P.queue(BOSS_LINES.start); P.shake = 8; P.bossOn = true;
      }
      return;
    }
    this.phase = this.hp > this.maxhp * 0.66 ? 1 : this.hp > this.maxhp * 0.33 ? 2 : 3;
    this.vy = Math.min(this.vy + GRAV, MAXFALL);
    const wasGround = this.onGround;
    if (this.state === 'walk') {
      this.face = 0; this.dir = dx > 0 ? 1 : -1;
      this.vx = this.dir * (0.45 + this.phase * 0.15) + this.kx; this.kx *= 0.85;
      if (--this.next <= 0) {
        const opts = ['stomp', 'stomp'];
        if (this.phase >= 2) opts.push('summon', 'spray');
        if (this.phase >= 3) opts.push('leap', 'leap');
        this.state = opts[(Math.random() * opts.length) | 0]; this.st = 0;
        if (this.state === 'summon' && P.lv.enemies.filter(e => e.alive && !e.boss).length >= 4) this.state = 'stomp';
        this.say(P, this.state);
      }
    } else if (this.state === 'stomp') {
      this.st++; this.vx = 0; this.face = 1;
      if (this.st === 24 && this.onGround) this.vy = -4.4;
    } else if (this.state === 'leap') {
      this.st++; this.face = 1;
      if (this.st === 20) { this.vy = -6.8; this.vx = clamp(dx / 42, -3, 3); }
      if (this.st < 20) this.vx = 0;
    } else if (this.state === 'summon') {
      this.st++; this.vx = 0; this.face = 1;
      if (this.st === 30) for (const s of [-1, 1]) {
        const ex = clamp(this.x + this.w / 2 + s * 44, this.minX + 8, this.maxX - 24), e = new Enemy('g', ex, 8 * TS);
        e.dir = s; P.lv.enemies.push(e); P.burst(ex + 6, 8 * TS + 8, '#e6e1fa', 14, 1.8);
      }
      if (this.st > 50) this.toWalk();
    } else if (this.state === 'spray') {
      this.st++; this.vx = 0; this.face = 1;
      if (this.st === 26 || this.st === 46) for (const k of [-1, 0, 1]) {
        P.shots.push({ x: this.x + this.w / 2 - 4, y: this.y + 4, w: 8, h: 8, vx: clamp(dx / 60, -2, 2) + k * 1.1, vy: -4.2 - Math.abs(k) * 0.4, t: 180 });
      }
      if (this.st === 26 || this.st === 46) Sound.sfx('fog');
      if (this.st > 70) this.toWalk();
    } else if (this.state === 'stun') {
      this.vx = 0; this.face = 2;
      if (++this.st > 60) this.toWalk();
    }
    moveBody(this, L);
    if (this.x < this.minX) { this.x = this.minX; this.kx = 0; }
    if (this.x + this.w > this.maxX) { this.x = this.maxX - this.w; this.kx = 0; }
    if (this.onGround && !wasGround && (this.state === 'stomp' || this.state === 'leap')) {
      P.shake = 10; Sound.sfx('pound');
      const gy = this.y + this.h;
      this.waves.push({ x: this.x + 2, y: gy, dir: -1, t: 140 }, { x: this.x + this.w - 2, y: gy, dir: 1, t: 140 });
      P.burst(this.x + this.w / 2, gy, '#e6e1fa', 20, 2.2);
      if (this.state === 'leap') { this.state = 'stun'; this.st = 0; } else this.toWalk();
    }
  }
  toWalk() { this.state = 'walk'; this.next = 110 - this.phase * 15 + (Math.random() * 40 | 0); }
  touch(P, p) {
    if (this.state === 'wait' || this.state === 'defeat' || this.state === 'dead') return;
    if (p.dash || p.pound) { this.onHit(P, p.pound ? 3 : 2, p.face, 'terlik'); p.bounce(5); return; }
    if (p.vy > 0 && p.y + p.h - p.vy <= this.y + 10) { this.onHit(P, 2, p.face, 'stomp'); p.bounce(Input.held('jump') ? 7 : 5.5); return; }
    p.hurt(P);
  }
  onHit(P, dmg, dir, wid) {
    if (!this.alive || this.iframe > 0 || this.state === 'wait' || this.state === 'defeat' || this.state === 'dead') return false;
    if (this.state === 'stun') dmg *= 1.5;
    this.hp -= dmg; this.flash = 8; this.iframe = wid === 'su' ? 4 : 12; this.kx = dir * 1.5;
    const W = WEAPONS.find(w => w.id === wid);
    P.pow(wid === 'stomp' ? 'PUF!' : W ? W.words[(Math.random() * W.words.length) | 0] : 'PAT!', this.x + this.w / 2, this.y - 4, W ? W.color : '#fff');
    Sound.sfx('hit'); P.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 8, 1.8); P.hitStop = 3;
    if (Math.random() < 0.12) this.say(P, 'hurt');
    if (!this.saidHalf && this.hp < this.maxhp * 0.66) { this.saidHalf = true; P.queue(BOSS_LINES.half); }
    if (!this.saidLow && this.hp < this.maxhp * 0.33) { this.saidLow = true; P.queue(BOSS_LINES.low); }
    if (this.hp <= 0) {
      this.hp = 0; this.state = 'defeat'; this.st = 0; this.waves = []; P.queue(BOSS_LINES.win); Sound.sfx('boss');
      for (const e of P.lv.enemies) if (!e.boss && e.alive) P.defeat(e, 1);
    }
    return true;
  }
  draw(P, g, cx, cy) {
    if (this.state === 'dead') return;
    const img = SPR.duman[this.face], bob = this.state === 'walk' ? Math.round(Math.sin(this.t * 0.2)) : 0;
    const x = this.x + this.w / 2 - img.width / 2 - cx, y = this.y + this.h - img.height + 2 - cy + bob;
    const shrink = this.state === 'defeat' ? 1 - this.st / 200 : 1;
    if (shrink < 1) {
      g.save(); g.translate(Math.round(x + img.width / 2), Math.round(y + img.height)); g.scale(shrink * (this.dir < 0 ? -1 : 1), shrink);
      g.drawImage(img, -img.width / 2, -img.height); g.restore();
    } else {
      blit(g, img, x, y, this.dir < 0);
      if (this.flash > 0 && (this.flash >> 1) % 2) blit(g, flashOf(img), x, y, this.dir < 0);
    }
    for (const w of this.waves) {
      g.fillStyle = 'rgba(230,225,250,0.85)'; g.fillRect(Math.round(w.x - 5 - cx), Math.round(w.y - 6 - cy), 10, 6);
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(w.x - 3 - cx), Math.round(w.y - 9 - cy), 6, 3);
    }
  }
}

/* Play'e boss desteği: bölümde B harfi varsa boss doğar; can çubuğu ekranda gösterilir */
{
  const initP = Play.prototype.initPuzzles, uiP = Play.prototype.drawPuzzleUI, defeatP = Play.prototype.defeat, respP = Play.prototype.onRespawn;
  Play.prototype.onRespawn = function () {
    respP.call(this);
    const B = this.bossRef;
    if (B && B.state !== 'dead' && B.state !== 'defeat' && B.state !== 'wait') {
      B.state = 'wait'; B.waves = []; B.x = B.maxX - 7 * TS; B.vx = 0; B.setGate(this, false); Music.play(this.lv.theme);
      for (const e of this.lv.enemies) if (!e.boss && e.alive && e.x > B.minX) e.alive = false;
      this.queue([['duman', 'HAH! Geri çekildiniz! Gelin bakalım, yine bekliyorum!']]);
    }
  };
  Play.prototype.initPuzzles = function () {
    initP.call(this);
    const L = this.lv;
    if (L.bossAt) { this.bossRef = new Boss(this, L.bossAt.x, L.bossAt.y); L.enemies.push(this.bossRef); }
  };
  Play.prototype.defeat = function (e, dir, stomp) {
    if (e.boss) { e.onHit(this, 3, dir || 1, 'terlik'); return; }
    defeatP.call(this, e, dir, stomp);
  };
  Play.prototype.drawPuzzleUI = function (c) {
    uiP.call(this, c);
    const B = this.bossRef;
    if (!B || B.state === 'wait' || B.state === 'dead') return;
    panel(c, 150, 74, 340, 42, 'rgba(29,22,56,0.85)', '#b9b3d6');
    text(c, 'Çavuş Duman', 166, 93, 14, '#e6e1fa', 'left', 700);
    text(c, `Evre ${B.phase}/3`, 476, 93, 12, '#cfc5ef', 'right');
    c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(166, 99, 308, 8);
    c.fillStyle = B.hp > B.maxhp * 0.33 ? '#ff8fae' : '#ff5c5c'; c.fillRect(166, 99, 308 * B.hp / B.maxhp, 8);
  };
}
