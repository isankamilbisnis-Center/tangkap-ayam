// Koneksi WebSocket dengan sambung ulang otomatis.
export class Net {
  constructor(onMsg, onStatus) {
    this.onMsg = onMsg;
    this.onStatus = onStatus || (() => {});
    this.onOpen = null;
    this.retry = 0;
    this.connect();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ws.readyState > 1) { clearTimeout(this.timer); this.connect(); }
    });
  }
  connect() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = this.ws = new WebSocket(`${proto}://${location.host}/ws`);
    ws.onopen = () => { this.retry = 0; this.onStatus(true); if (this.onOpen) this.onOpen(); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.onMsg(m); };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.onStatus(false);
      this.timer = setTimeout(() => this.connect(), Math.min(4000, 400 * (++this.retry)));
    };
    ws.onerror = () => {};
  }
  send(m) {
    if (this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; }
    return false;
  }
}
