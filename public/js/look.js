// Pilihan tampilan karakter. Dipakai server (validasi), host (3D), dan HP (pembuat karakter).
export const LOOK = {
  skin: { label: 'Kulit', list: ['#f6d2ad', '#e7b48a', '#c98b5c', '#8d5a3b'] },
  shirt: {
    label: 'Baju', list: ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f', '#06d6a0', '#118ab2',
      '#3a86ff', '#8338ec', '#ff006e', '#8ac926', '#6d6875', '#f1f1f1']
  },
  hair: { label: 'Rambut', list: ['Pendek', 'Jabrik', 'Panjang', 'Kuncir', 'Keriting', 'Botak'] },
  hairColor: { label: 'Warna rambut', list: ['#2b1d14', '#6b3e1f', '#e0b84f', '#b8432c', '#9aa0a6', '#4a7bd0'] },
  hat: { label: 'Topi', list: ['Tanpa', 'Topi', 'Kupluk', 'Caping', 'Koboi', 'Mahkota'] },
  acc: { label: 'Aksesoris', list: ['Tanpa', 'Kacamata', 'Kacamata hitam', 'Syal', 'Ransel', 'Dasi kupu'] }
};
export const LOOK_KEYS = Object.keys(LOOK);

export function randomLook() {
  const r = n => Math.floor(Math.random() * n);
  const o = {};
  for (const k of LOOK_KEYS) o[k] = r(LOOK[k].list.length);
  if (Math.random() < 0.4) o.hat = 0;
  if (Math.random() < 0.5) o.acc = 0;
  return o;
}

// look = { skin, shirt, hair, hairColor, hat, acc } berisi indeks pilihan
export function sanitizeLook(l) {
  const o = {};
  for (const k of LOOK_KEYS) {
    const v = l && Number.isInteger(l[k]) ? l[k] : 0;
    o[k] = v >= 0 && v < LOOK[k].list.length ? v : 0;
  }
  return o;
}

export const shirtColor = l => LOOK.shirt.list[l?.shirt ?? 0];
