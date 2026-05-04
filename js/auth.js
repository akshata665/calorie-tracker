// ─── AUTH MODULE ─────────────────────────────────────────────────────────────
const Auth = {
  login(usernameOrEmail, password) {
    const users = DB.getUsers();
    const user = users.find(u =>
      (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === password
    );
    if (!user) return { success: false, message: 'Invalid username or password.' };
    sessionStorage.setItem('caliq_session', JSON.stringify({ userId: user.id, role: user.role }));
    return { success: true, user };
  },

  register(data) {
    const users = DB.getUsers();
    if (users.find(u => u.username === data.username))
      return { success: false, message: 'Username already taken.' };
    if (users.find(u => u.email === data.email))
      return { success: false, message: 'Email already registered.' };

    const user = {
      id: 'u_' + uid(),
      role: data.role || 'user',
      firstName: data.firstName,
      lastName: data.lastName,
      username: data.username,
      email: data.email,
      password: data.password,
      height: data.height || 170,
      weight: data.weight || 70,
      age: data.age || 25,
      gender: data.gender || 'male',
      calorieGoal: data.calorieGoal || 2000,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    DB.setUsers(users);
    return { success: true };
  },

  logout() {
    sessionStorage.removeItem('caliq_session');
    window.location.href = 'index.html';
  },

  getSession() {
    try { return JSON.parse(sessionStorage.getItem('caliq_session')); } catch { return null; }
  },

  requireAuth(role) {
    const session = this.getSession();
    if (!session) { window.location.href = 'index.html'; return null; }
    if (role && session.role !== role) { window.location.href = 'index.html'; return null; }
    return session;
  },

  currentUser() {
    const session = this.getSession();
    if (!session) return null;
    return DB.getUsers().find(u => u.id === session.userId) || null;
  },

  updateProfile(updates) {
    const user = this.currentUser();
    if (!user) return false;
    const users = DB.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx < 0) return false;
    Object.assign(users[idx], updates);
    DB.setUsers(users);
    return true;
  }
};
