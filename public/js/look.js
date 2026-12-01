// Pilihan tampilan karakter. Dipakai server (validasi), host (3D), dan HP (pembuat karakter).
// Model orang: Kenney "Mini Characters" (CC0, www.kenney.nl), file di /models/<id>.glb
export const MODELS = ['male-a', 'male-b', 'male-c', 'male-d', 'male-e', 'male-f', 'male-g',
  'female-a', 'female-b', 'female-c', 'female-d', 'female-e', 'female-f', 'worker', 'robot', 'alien'];

export const LOOK = {
  model: { label: 'Karakter', list: MODELS, thumbs: true },
  color: {
    label: 'Warna tim', list: ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f', '#06d6a0', '#118ab2',
      '#3a86ff', '#8338ec', '#ff006e', '#8ac926', '#6d6875', '#f1f1f1']
  },
  hat: { label: 'Topi', list: ['Tanpa', 'Topi', 'Kupluk', 'Caping', 'Koboi', 'Mahkota'] },
  acc: { label: 'Aksesoris', list: ['Tanpa', 'Kacamata', 'Kacamata hitam', 'Syal'] }
};
export const LOOK_KEYS = Object.keys(LOOK);

export function randomLook() {
  const r = n => Math.floor(Math.random() * n);
  const o = {};
  for (const k of LOOK_KEYS) o[k] = r(LOOK[k].list.length);
  if (Math.random() < 0.55) o.hat = 0;
  if (Math.random() < 0.55) o.acc = 0;
  return o;
}

// look = { model, color, hat, acc } berisi indeks pilihan
export function sanitizeLook(l) {
  const o = {};
  for (const k of LOOK_KEYS) {
    const v = l && Number.isInteger(l[k]) ? l[k] : 0;
    o[k] = v >= 0 && v < LOOK[k].list.length ? v : 0;
  }
  return o;
}

// warna tim pemain (nomor dada, label nama, syal ayam)
export const shirtColor = l => LOOK.color.list[l?.color ?? 0];
export const modelId = l => MODELS[l?.model ?? 0];
