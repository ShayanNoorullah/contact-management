// Browser demo backend: answers the app's API calls from localStorage,
// matching the Spring Boot API's request and response shapes.
import { buildSeed } from './seed';

const KEY = 'contacthub.demo.v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through to a fresh seed */ }
  const seed = buildSeed();
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

const ok = (message, data) => ({ success: true, message, data });
const fail = (status, message, data) => {
  const err = new Error(message);
  err.response = { status, data: { success: false, message, data } };
  return err;
};

const publicUser = (u) => ({
  id: u.id, firstName: u.firstName, lastName: u.lastName,
  email: u.email || null, phoneNumber: u.phoneNumber || null, createdAt: u.createdAt,
});
const tokenFor = (u) => `demo.${u.id}.${Math.random().toString(36).slice(2)}`;
const authResponse = (u) => ({
  token: tokenFor(u), type: 'Bearer', userId: u.id, firstName: u.firstName,
  lastName: u.lastName, email: u.email || null, phoneNumber: u.phoneNumber || null,
});

function currentUser(db, config) {
  const header = config.headers?.Authorization || config.headers?.authorization || '';
  const m = /^Bearer demo\.(\d+)\./.exec(header);
  const user = m && db.users.find((u) => u.id === Number(m[1]));
  if (!user) throw fail(401, 'Session expired. Please sign in again.');
  return user;
}

const clean = (s) => (typeof s === 'string' ? s.trim() : s);

function toContact(db, body, existing) {
  const firstName = clean(body.firstName);
  const lastName = clean(body.lastName);
  const errors = {};
  if (!firstName) errors.firstName = 'First name is required';
  if (!lastName) errors.lastName = 'Last name is required';
  if (Object.keys(errors).length) throw fail(400, 'Validation failed', errors);
  const now = new Date().toISOString();
  return {
    id: existing ? existing.id : db.nextIds.contact++,
    firstName,
    lastName,
    title: clean(body.title) || null,
    emails: (body.emails || []).filter((e) => clean(e.email))
      .map((e) => ({ id: db.nextIds.email++, email: clean(e.email), label: e.label || 'work' })),
    phones: (body.phones || []).filter((p) => clean(p.phoneNumber))
      .map((p) => ({ id: db.nextIds.phone++, phoneNumber: clean(p.phoneNumber), label: p.label || 'work' })),
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now,
  };
}

const csvCell = (v) => {
  if (v == null) return '';
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function toCsv(list) {
  const rows = ['firstName,lastName,title,email1Label,email1,email2Label,email2,phone1Label,phone1,phone2Label,phone2'];
  list.forEach((c) => {
    const e = c.emails; const p = c.phones;
    rows.push([
      c.firstName, c.lastName, c.title,
      e[0]?.label, e[0]?.email, e[1]?.label, e[1]?.email,
      p[0]?.label, p[0]?.phoneNumber, p[1]?.label, p[1]?.phoneNumber,
    ].map(csvCell).join(','));
  });
  return rows.join('\n') + '\n';
}

function parseCsvLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const sortByName = (a, b) => a.firstName.localeCompare(b.firstName) || a.lastName.localeCompare(b.lastName);

function readFile(file) {
  if (file && typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsText(file);
  });
}

async function handle(config) {
  const db = load();
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/api/, '').split('?')[0];
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});

  if (method === 'post' && url === '/auth/login') {
    const username = clean(body.username || '').toLowerCase();
    const user = db.users.find((u) => (u.email || '').toLowerCase() === username || (u.phoneNumber || '') === clean(body.username));
    if (!user || user.password !== body.password) throw fail(401, 'Invalid email/phone or password');
    return [200, ok('Login successful', authResponse(user))];
  }

  if (method === 'post' && url === '/auth/register') {
    const errors = {};
    if (!clean(body.firstName)) errors.firstName = 'First name is required';
    if (!clean(body.lastName)) errors.lastName = 'Last name is required';
    if (!body.password || body.password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (!clean(body.email) && !clean(body.phoneNumber)) errors.email = 'Email or phone number is required';
    if (Object.keys(errors).length) throw fail(400, 'Validation failed', errors);
    const email = clean(body.email) || null;
    const phone = clean(body.phoneNumber) || null;
    if (email && db.users.some((u) => (u.email || '').toLowerCase() === email.toLowerCase())) throw fail(409, `Email already registered: ${email}`);
    if (phone && db.users.some((u) => u.phoneNumber === phone)) throw fail(409, `Phone number already registered: ${phone}`);
    const user = {
      id: db.nextIds.user++, firstName: clean(body.firstName), lastName: clean(body.lastName),
      email, phoneNumber: phone, password: body.password, createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.contacts[user.id] = [];
    save(db);
    return [201, ok('Registration successful', authResponse(user))];
  }

  const user = currentUser(db, config);
  const list = db.contacts[user.id] || (db.contacts[user.id] = []);

  if (method === 'get' && url === '/users/me') return [200, ok('User profile retrieved', publicUser(user))];

  if (method === 'put' && url === '/users/me/password') {
    if (body.currentPassword !== user.password) throw fail(400, 'Current password is incorrect');
    if (!body.newPassword || body.newPassword.length < 6) throw fail(400, 'Password must be at least 6 characters');
    user.password = body.newPassword;
    save(db);
    return [200, ok('Password changed successfully', null)];
  }

  if (method === 'get' && url === '/contacts/export') {
    return [200, new Blob([toCsv([...list].sort(sortByName))], { type: 'text/csv' })];
  }

  if (method === 'post' && url === '/contacts/import') {
    const file = body instanceof FormData ? body.get('file') : null;
    if (!file || !file.size) throw fail(400, 'Uploaded file is empty');
    const lines = (await readFile(file)).split(/\r?\n/).slice(1);
    let count = 0;
    lines.forEach((line) => {
      if (!line.trim()) return;
      const c = parseCsvLine(line).map((x) => x.trim());
      if (c.length < 3 || !c[0] || !c[1]) return;
      list.push(toContact(db, {
        firstName: c[0], lastName: c[1], title: c[2],
        emails: [{ label: c[3] || 'work', email: c[4] }, { label: c[5] || 'personal', email: c[6] }],
        phones: [{ label: c[7] || 'work', phoneNumber: c[8] }, { label: c[9] || 'personal', phoneNumber: c[10] }],
      }));
      count++;
    });
    save(db);
    return [200, ok(`Imported ${count} contacts successfully`, `${count} contacts imported`)];
  }

  if (method === 'get' && url === '/contacts') {
    const page = Number(config.params?.page ?? 0);
    const size = Number(config.params?.size ?? 10);
    const search = clean(config.params?.search || '').toLowerCase();
    const matched = list
      .filter((c) => !search || c.firstName.toLowerCase().includes(search) || c.lastName.toLowerCase().includes(search))
      .sort(sortByName);
    const totalPages = Math.ceil(matched.length / size);
    return [200, ok('Contacts retrieved', {
      content: matched.slice(page * size, page * size + size),
      totalElements: matched.length,
      totalPages,
      number: page,
      size,
      first: page === 0,
      last: page >= totalPages - 1,
      empty: matched.length === 0,
    })];
  }

  const m = /^\/contacts\/(\d+)$/.exec(url);
  if (m) {
    const id = Number(m[1]);
    const idx = list.findIndex((c) => c.id === id);
    if (idx < 0) throw fail(404, `Contact not found with id: ${id}`);
    if (method === 'get') return [200, ok('Contact retrieved', list[idx])];
    if (method === 'put') {
      list[idx] = toContact(db, body, list[idx]);
      save(db);
      return [200, ok('Contact updated successfully', list[idx])];
    }
    if (method === 'delete') {
      list.splice(idx, 1);
      save(db);
      return [200, ok('Contact deleted successfully', null)];
    }
  }

  if (method === 'post' && url === '/contacts') {
    const contact = toContact(db, body);
    list.push(contact);
    save(db);
    return [201, ok('Contact created successfully', contact)];
  }

  throw fail(404, 'Not found');
}

export function installDemoBackend(instance) {
  instance.defaults.adapter = async (config) => {
    await new Promise((r) => setTimeout(r, 120));
    try {
      const [status, data] = await handle(config);
      return { data, status, statusText: 'OK', headers: {}, config, request: {} };
    } catch (err) {
      if (err.response) {
        err.config = config;
        err.response = { ...err.response, statusText: '', headers: {}, config };
        err.isAxiosError = true;
      }
      throw err;
    }
  };
}

export const DEMO_CREDENTIALS = { username: 'demo@contacthub.app', password: 'demo1234' };
