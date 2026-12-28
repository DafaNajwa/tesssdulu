const kanvas = document.getElementById('langit');
const ctx = kanvas.getContext('2d');
const label = document.getElementById('nama');
const awal = ['Naga', 'Kancil', 'Perahu', 'Garuda', 'Kucing', 'Lentera', 'Penyu'];
const akhir = ['Tidur', 'Pemberani', 'dari Timur', 'yang Hilang', 'Malam', 'Kecil'];
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;

let lebar, tinggi, latar = [], rasi = [], nama = '', meteor = null;
const pilih = a => a[Math.floor(Math.random() * a.length)];

function ukur() {
  const r = window.devicePixelRatio || 1;
  lebar = innerWidth;
  tinggi = innerHeight;
  kanvas.width = lebar * r;
  kanvas.height = tinggi * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  latar = Array.from({ length: Math.floor(lebar * tinggi / 5000) }, () => ({
    x: Math.random() * lebar,
    y: Math.random() * tinggi,
    r: Math.random() * 1.3 + 0.2,
    f: Math.random() * 6.28
  }));
}

function perbarui() {
  if (!rasi.length) { nama = ''; label.textContent = 'Langit masih kosong'; return; }
  if (rasi.length >= 3 && !nama) nama = `Rasi ${pilih(awal)} ${pilih(akhir)}`;
  if (rasi.length < 3) nama = '';
  label.textContent = nama || `${rasi.length} bintang, butuh 3 untuk dapat nama`;
}

function titik(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function gambar(t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, tinggi);
  g.addColorStop(0, '#0d0f2b');
  g.addColorStop(1, '#2b2663');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, lebar, tinggi);

  ctx.fillStyle = '#fff';
  for (const s of latar) {
    ctx.globalAlpha = diam ? 0.6 : 0.5 + 0.4 * Math.sin(t / 700 + s.f);
    titik(s.x, s.y, s.r);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  rasi.forEach((s, i) => i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y));
  ctx.stroke();

  ctx.fillStyle = '#ffd98a';
  ctx.shadowColor = '#ffd98a';
  ctx.shadowBlur = 18;
  rasi.forEach(s => titik(s.x, s.y, 4.5));
  ctx.shadowBlur = 0;

  if (!diam) {
    if (!meteor && Math.random() < 0.004) meteor = { x: Math.random() * lebar, y: 0, umur: 60 };
    if (meteor) {
      ctx.strokeStyle = `rgba(255,255,255,${meteor.umur / 60})`;
      ctx.beginPath();
      ctx.moveTo(meteor.x, meteor.y);
      ctx.lineTo(meteor.x - 70, meteor.y - 35);
      ctx.stroke();
      meteor.x += 9;
      meteor.y += 4.5;
      if (--meteor.umur <= 0) meteor = null;
    }
  }
}

function putar(t) {
  gambar(t);
  requestAnimationFrame(putar);
}

kanvas.addEventListener('pointerdown', e => {
  rasi.push({ x: e.clientX, y: e.clientY });
  perbarui();
});

document.getElementById('acak').onclick = () => {
  const jumlah = 5 + Math.floor(Math.random() * 4);
  rasi = Array.from({ length: jumlah }, (_, i) => ({
    x: lebar * (0.12 + 0.76 * (i + Math.random() * 0.6) / jumlah),
    y: tinggi * (0.35 + Math.random() * 0.3)
  }));
  nama = '';
  perbarui();
};
document.getElementById('urung').onclick = () => { rasi.pop(); perbarui(); };
document.getElementById('hapus').onclick = () => { rasi = []; perbarui(); };
document.getElementById('simpan').onclick = () => {
  gambar(performance.now());
  ctx.fillStyle = '#ffd98a';
  ctx.font = '28px Fraunces, Georgia, serif';
  ctx.fillText(nama || 'Rasi Bintangku', 32, tinggi - 32);
  const a = document.createElement('a');
  a.download = 'rasi-bintangku.png';
  a.href = kanvas.toDataURL('image/png');
  a.click();
};

addEventListener('resize', ukur);
ukur();
requestAnimationFrame(putar);
