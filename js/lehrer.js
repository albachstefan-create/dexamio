/* ==========================================================================
   LEHRER-PORTAL — Kursgruppen, Hausaufgaben & 3-Schüler-Premium-Bonus
   ========================================================================== */
window.LehrerPortal = (function () {
  const PREVIEW_KEY = 'dexamio_teacher_preview_v1';
  let userId = null;

  function setUser(u) { userId = u && u.id ? u.id : null; }
  function hasProfile() { return !!userId; }
  function key() { return userId ? 'dexamio_teacher_v1_' + userId : PREVIEW_KEY; }
  function store() { return hasProfile() ? window.localStorage : window.sessionStorage; }

  function load() {
    try {
      const raw = store().getItem(key());
      if (raw) {
        const d = JSON.parse(raw);
        if (Array.isArray(d.groups)) return d;
      }
    } catch (_) {}
    return { groups: [] };
  }

  function save(data) {
    try { store().setItem(key(), JSON.stringify(data)); } catch (_) {}
  }

  function makeCode() {
    return 'DX-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  }

  function createGroup({ name, exam, level }) {
    const data = load();
    const g = {
      id: 'grp-' + Date.now(),
      name: String(name || 'Neue Kursgruppe').trim(),
      exam: exam || 'telc',
      level: level || 'B1',
      code: makeCode(),
      students: [],
      homework: [],
      createdAt: new Date().toISOString()
    };
    data.groups.unshift(g);
    save(data);
    return g;
  }

  function deleteGroup(groupId) {
    const data = load();
    data.groups = data.groups.filter(g => g.id !== groupId);
    save(data);
  }

  function addHomework(groupId, { title, targetUrl, due }) {
    const data = load();
    const g = data.groups.find(x => x.id === groupId);
    if (!g) return null;
    const hw = {
      id: 'hw-' + Date.now(),
      title: String(title || '').trim(),
      targetUrl: targetUrl || `pruefung.html?exam=${g.exam}&level=${g.level}`,
      due: due || '',
      createdAt: new Date().toISOString()
    };
    g.homework.unshift(hw);
    save(data);
    return hw;
  }

  function addStudent(groupId, { name, level, xp, readyPct }) {
    const data = load();
    const g = data.groups.find(x => x.id === groupId);
    if (!g) return null;
    const st = {
      id: 'stu-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      name: String(name || 'Kursteilnehmer/in').trim(),
      level: Number(level || 2),
      xp: Number(xp || 140),
      readyPct: Number(readyPct || 35),
      active: true
    };
    g.students.push(st);
    save(data);
    return st;
  }

  function countActiveStudents() {
    const data = load();
    return data.groups.reduce((acc, g) => acc + (g.students ? g.students.filter(s => s.active).length : 0), 0);
  }

  function isTeacherPremiumUnlocked() {
    return hasProfile() && countActiveStudents() >= 3;
  }

  return {
    setUser, hasProfile, load, createGroup, deleteGroup,
    addHomework, addStudent, countActiveStudents, isTeacherPremiumUnlocked
  };
})();
