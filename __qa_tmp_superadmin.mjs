import dotenv from 'dotenv';
dotenv.config({ path: 'SalamaBack/.env' });

const login = await fetch('http://127.0.0.1:8000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: process.env.SUPERADMIN_EMAIL, password: process.env.SUPERADMIN_PASSWORD }),
});
const auth = await login.json();
console.log(JSON.stringify({ login: login.status, role: auth.user?.role ?? auth.personnel?.role ?? null, message: auth.message ?? null, hasToken: Boolean(auth.token) }));

if (auth.token) {
  const headers = { Authorization: 'Bearer ' + auth.token, 'Content-Type': 'application/json' };
  for (const path of ['/admin/stats', '/admin/etablissements']) {
    const res = await fetch('http://127.0.0.1:8000/api' + path, { headers });
    const text = await res.text();
    console.log(JSON.stringify({ path, status: res.status, sample: text.slice(0, 250) }));
  }
}
