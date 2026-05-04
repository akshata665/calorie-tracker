// ─── REPORTS MODULE ───────────────────────────────────────────────────────────
const Reports = {
  getDateRange(type) {
    const today = new Date();
    const dates = [];
    let count = type === 'daily' ? 1 : type === 'weekly' ? 7 : 30;
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  },

  generate(userId, type) {
    const dates = this.getDateRange(type);
    const logs = dates.map(date => DB.getUserLog(userId, date) || DB.emptyLog(userId, date));

    const result = {
      type, dates,
      totalIntake: 0,
      totalBurnt: 0,
      avgIntake: 0,
      avgBurnt: 0,
      days: [],
      mealBreakdown: { breakfast: 0, lunch: 0, dinner: 0, snack: 0 },
      exerciseBreakdown: {}
    };

    logs.forEach((log, i) => {
      const intake = log.meals.reduce((s, m) => s + (m.calories || 0), 0);
      const burnt = log.exercises.reduce((s, e) => s + (e.caloriesBurnt || 0), 0);
      result.totalIntake += intake;
      result.totalBurnt += burnt;

      log.meals.forEach(m => {
        result.mealBreakdown[m.type] = (result.mealBreakdown[m.type] || 0) + m.calories;
      });
      log.exercises.forEach(e => {
        result.exerciseBreakdown[e.activity] = (result.exerciseBreakdown[e.activity] || 0) + e.caloriesBurnt;
      });

      result.days.push({ date: dates[i], intake, burnt, ratio: intake > 0 ? Math.round(burnt / intake * 100) : 0, meals: log.meals.length, exercises: log.exercises.length });
    });

    const activeDays = result.days.filter(d => d.intake > 0).length || 1;
    result.avgIntake = Math.round(result.totalIntake / activeDays);
    result.avgBurnt = Math.round(result.totalBurnt / activeDays);
    result.overallRatio = result.totalIntake > 0 ? Math.round(result.totalBurnt / result.totalIntake * 100) : 0;
    result.bestDay = result.days.reduce((best, d) => d.ratio > (best?.ratio || 0) ? d : best, null);
    return result;
  },

  adminSummary() {
    const users = DB.getUsers().filter(u => u.role === 'user');
    return users.map(user => {
      const report = this.generate(user.id, 'weekly');
      return {
        user,
        weeklyIntake: report.totalIntake,
        weeklyBurnt: report.totalBurnt,
        ratio: report.overallRatio,
        activeDays: report.days.filter(d => d.intake > 0).length,
        bmi: calcBMI(user.weight, user.height)
      };
    });
  }
};
