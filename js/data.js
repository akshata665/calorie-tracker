// ─── DATA LAYER ──────────────────────────────────────────────────────────────
const DB = {
  get(key) {
    try { return JSON.parse(localStorage.getItem('caliq_' + key)) || null; } catch { return null; }
  },
  set(key, val) {
    localStorage.setItem('caliq_' + key, JSON.stringify(val));
  },
  getUsers() { return this.get('users') || []; },
  setUsers(u) { this.set('users', u); },
  getLogs() { return this.get('logs') || []; },
  setLogs(l) { this.set('logs', l); },
  getAlerts() { return this.get('alerts') || []; },
  setAlerts(a) { this.set('alerts', a); },

  getUserLog(userId, date) {
    const logs = this.getLogs();
    return logs.find(l => l.userId === userId && l.date === date) || null;
  },
  saveUserLog(log) {
    const logs = this.getLogs();
    const idx = logs.findIndex(l => l.userId === log.userId && l.date === log.date);
    if (idx >= 0) logs[idx] = log; else logs.push(log);
    this.setLogs(logs);
  },
  emptyLog(userId, date) {
    return { userId, date, meals: [], exercises: [] };
  },
  getUserLogs(userId) {
    return this.getLogs().filter(l => l.userId === userId);
  }
};

// ─── SEED DEMO DATA ───────────────────────────────────────────────────────────
function seedDemoData() {
  if (DB.get('seeded')) return;

  const users = [
    {
      id: 'u_admin',
      role: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      username: 'admin',
      email: 'admin@caloriq.com',
      password: 'admin123',
      height: 175, weight: 75, age: 30, gender: 'male',
      calorieGoal: 2200,
      createdAt: new Date().toISOString()
    },
    {
      id: 'u_john',
      role: 'user',
      firstName: 'John',
      lastName: 'Smith',
      username: 'john',
      email: 'john@example.com',
      password: 'user123',
      height: 180, weight: 82, age: 28, gender: 'male',
      calorieGoal: 2500,
      createdAt: new Date().toISOString()
    },
    {
      id: 'u_sarah',
      role: 'user',
      firstName: 'Sarah',
      lastName: 'Johnson',
      username: 'sarah',
      email: 'sarah@example.com',
      password: 'user123',
      height: 165, weight: 60, age: 25, gender: 'female',
      calorieGoal: 1800,
      createdAt: new Date().toISOString()
    }
  ];
  DB.setUsers(users);

  // Generate 30 days of sample logs for john
  const logs = [];
  const today = new Date();
  for (let d = 29; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];

    const intake = 1800 + Math.floor(Math.random() * 800);
    const burnt = 300 + Math.floor(Math.random() * 600);

    logs.push({
      userId: 'u_john',
      date: dateStr,
      meals: [
        { id: `m1_${d}`, type: 'breakfast', food: d % 3 === 0 ? 'Oats with Banana' : d % 3 === 1 ? 'Scrambled Eggs & Toast' : 'Greek Yogurt & Granola', calories: 350 + Math.floor(Math.random() * 150), time: '08:' + (10 + Math.floor(Math.random()*20)).toString().padStart(2,'0'), quantity: 1 },
        { id: `m2_${d}`, type: 'lunch', food: d % 3 === 0 ? 'Chicken Rice Bowl' : d % 3 === 1 ? 'Salad with Grilled Salmon' : 'Pasta with Tomato Sauce', calories: 550 + Math.floor(Math.random() * 250), time: '13:' + (10 + Math.floor(Math.random()*30)).toString().padStart(2,'0'), quantity: 1 },
        { id: `m3_${d}`, type: 'dinner', food: d % 3 === 0 ? 'Steak with Vegetables' : d % 3 === 1 ? 'Grilled Fish & Quinoa' : 'Lentil Soup & Bread', calories: 700 + Math.floor(Math.random() * 300), time: '19:' + (15 + Math.floor(Math.random()*30)).toString().padStart(2,'0'), quantity: 1 }
      ],
      exercises: d % 3 === 0 ? [] : [
        { id: `e1_${d}`, activity: d % 2 === 0 ? 'Walking' : 'Running', duration: 30 + Math.floor(Math.random() * 30), caloriesBurnt: burnt, time: '07:00', icon: d % 2 === 0 ? '🚶' : '🏃' }
      ]
    });
  }

  // Also seed a few for sarah
  for (let d = 6; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];
    logs.push({
      userId: 'u_sarah',
      date: dateStr,
      meals: [
        { id: `sm1_${d}`, type: 'breakfast', food: 'Smoothie Bowl', calories: 280, time: '07:30', quantity: 1 },
        { id: `sm2_${d}`, type: 'lunch', food: 'Quinoa Salad', calories: 420, time: '12:30', quantity: 1 },
        { id: `sm3_${d}`, type: 'dinner', food: 'Grilled Chicken & Veggies', calories: 550, time: '18:30', quantity: 1 }
      ],
      exercises: [
        { id: `se1_${d}`, activity: 'Yoga', duration: 45, caloriesBurnt: 200, time: '06:30', icon: '🧘' }
      ]
    });
  }

  DB.setLogs(logs);
  DB.set('seeded', true);
}

seedDemoData();

// ─── CALORIE LIBRARY ──────────────────────────────────────────────────────────
const FOOD_DB = [
  { name: 'Oats (1 cup)', cal: 307 }, { name: 'Banana', cal: 105 }, { name: 'Apple', cal: 95 },
  { name: 'Boiled Egg', cal: 78 }, { name: 'Scrambled Eggs (2)', cal: 180 }, { name: 'White Bread (slice)', cal: 79 },
  { name: 'Brown Rice (1 cup)', cal: 216 }, { name: 'White Rice (1 cup)', cal: 242 },
  { name: 'Chicken Breast (100g)', cal: 165 }, { name: 'Salmon (100g)', cal: 208 },
  { name: 'Pasta (1 cup cooked)', cal: 220 }, { name: 'Milk (1 cup)', cal: 149 },
  { name: 'Greek Yogurt (1 cup)', cal: 130 }, { name: 'Almonds (1 oz)', cal: 164 },
  { name: 'Orange', cal: 62 }, { name: 'Spinach Salad', cal: 65 }, { name: 'Pizza Slice', cal: 285 },
  { name: 'Burger', cal: 540 }, { name: 'French Fries (medium)', cal: 365 },
  { name: 'Lentils (1 cup)', cal: 230 }, { name: 'Avocado (half)', cal: 120 },
  { name: 'Protein Shake', cal: 160 }, { name: 'Granola Bar', cal: 193 },
  { name: 'Coffee with Milk', cal: 40 }, { name: 'Orange Juice (1 cup)', cal: 112 },
  { name: 'Idli (2 pieces)', cal: 138 }, { name: 'Dosa (plain)', cal: 170 }, { name: 'Masala Dosa', cal: 230 },
  { name: 'Rava Dosa', cal: 195 }, { name: 'Sambar (1 cup)', cal: 92 }, { name: 'Dal (1 cup)', cal: 198 },
  { name: 'Roti / Chapathi (1)', cal: 120 }, { name: 'Aloo Paratha (1)', cal: 260 }, { name: 'Plain Paratha (1)', cal: 200 },
  { name: 'Puri (1)', cal: 110 }, { name: 'Upma (1 cup)', cal: 175 }, { name: 'Poha (1 cup)', cal: 180 },
  { name: 'Curd Rice (1 cup)', cal: 195 }, { name: 'Vada (Medu Vada, 2 pcs)', cal: 230 },
  { name: 'Ven Pongal (1 cup)', cal: 220 }, { name: 'Rasam (1 cup)', cal: 45 },
  { name: 'Coconut Chutney (2 tbsp)', cal: 60 }, { name: 'Chicken Biryani (1 cup)', cal: 350 },
  { name: 'Veg Biryani (1 cup)', cal: 250 }, { name: 'Paneer Butter Masala (1 cup)', cal: 280 },
  { name: 'Palak Paneer (1 cup)', cal: 210 }, { name: 'Rajma (1 cup)', cal: 210 },
  { name: 'Chole (1 cup)', cal: 240 }, { name: 'Mutton Curry (100g)', cal: 260 },
  { name: 'Fish Curry (100g)', cal: 150 }, { name: 'Egg Curry (1 egg)', cal: 140 },
  { name: 'Khichdi (1 cup)', cal: 190 }, { name: 'Pulao (1 cup)', cal: 230 },
  { name: 'Lassi (1 glass)', cal: 150 }, { name: 'Buttermilk / Chaas (1 glass)', cal: 50 },
  { name: 'Filter Coffee (1 cup)', cal: 45 }, { name: 'Masala Chai (1 cup)', cal: 55 },
  { name: 'Coconut Water (1 glass)', cal: 45 }, { name: 'Gulab Jamun (1 piece)', cal: 150 },
  { name: 'Jalebi (2 pieces)', cal: 150 }, { name: 'Halwa (100g)', cal: 320 },
  { name: 'Murukku (handful)', cal: 130 }, { name: 'Sundal (1 cup)', cal: 160 },
  { name: 'Puttu (1 serving)', cal: 175 }, { name: 'Appam (2 pieces)', cal: 130 },
  { name: 'Uttapam (1 piece)', cal: 185 }, { name: 'Pesarattu (1 piece)', cal: 160 }
];

const EXERCISE_DB = [
  { name: 'Walking (30 min)', cal: 150, icon: '🚶' }, { name: 'Running (30 min)', cal: 300, icon: '🏃' },
  { name: 'Cycling (30 min)', cal: 250, icon: '🚴' }, { name: 'Swimming (30 min)', cal: 350, icon: '🏊' },
  { name: 'Yoga (45 min)', cal: 200, icon: '🧘' }, { name: 'Weight Training (45 min)', cal: 280, icon: '🏋️' },
  { name: 'HIIT (20 min)', cal: 300, icon: '⚡' }, { name: 'Rope Skipping (20 min)', cal: 220, icon: '🪢' },
  { name: 'Badminton (30 min)', cal: 210, icon: '🏸' }, { name: 'Football (45 min)', cal: 320, icon: '⚽' },
  { name: 'Cricket (60 min)', cal: 280, icon: '🏏' }, { name: 'Stair Climbing (20 min)', cal: 180, icon: '🪜' },
  { name: 'Dancing (30 min)', cal: 200, icon: '💃' }, { name: 'Stretching (20 min)', cal: 80, icon: '🤸' }
];

// ─── CALCULATIONS ─────────────────────────────────────────────────────────────
function calcBMI(weight, height) {
  if (!weight || !height) return 0;
  return parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1));
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'var(--accent-blue)', icon: '⚠️' };
  if (bmi < 25) return { label: 'Normal', color: 'var(--accent-green)', icon: '✅' };
  if (bmi < 30) return { label: 'Overweight', color: '#ffd54f', icon: '⚠️' };
  if (bmi < 35) return { label: 'Obese I', color: 'var(--accent-orange)', icon: '🔴' };
  return { label: 'Obese II', color: 'var(--accent-red)', icon: '🔴' };
}

function calcBMR(user) {
  if (!user.weight || !user.height || !user.age) return 2000;
  if (user.gender === 'male') return Math.round(10 * user.weight + 6.25 * user.height - 5 * user.age + 5);
  return Math.round(10 * user.weight + 6.25 * user.height - 5 * user.age - 161);
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function uid() {
  return Math.random().toString(36).substr(2, 9);
}
