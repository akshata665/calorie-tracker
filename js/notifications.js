// ─── NOTIFICATION / ALERT ENGINE ─────────────────────────────────────────────
const Notifications = {
  check(userId) {
    const user = DB.getUsers().find(u => u.id === userId);
    if (!user) return;
    const today = todayStr();
    const log = DB.getUserLog(userId, today) || DB.emptyLog(userId, today);
    const totalIntake = this.sumIntake(log);
    const totalBurnt = this.sumBurnt(log);
    const alerts = DB.getAlerts();
    const existing = alerts.filter(a => a.userId === userId && a.date === today).map(a => a.type);
    const newAlerts = [];
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    // No exercise logged today (check after 18:00)
    const hour = new Date().getHours();
    if (hour >= 18 && log.exercises.length === 0 && !existing.includes('no_exercise')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'no_exercise', severity: 'warning', title: '🏃 No Exercise Today!', message: `You haven't logged any exercise today. A 30-min walk burns ~150 kcal. Time to move!`, time: now });
    }

    // Calories not burnt (burnt < 30% of intake)
    if (totalIntake > 0 && totalBurnt < totalIntake * 0.3 && !existing.includes('low_burn')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'low_burn', severity: 'urgent', title: '🔥 Calories Not Burnt!', message: `You've eaten ${totalIntake} kcal but only burned ${totalBurnt} kcal (${Math.round(totalBurnt/totalIntake*100)}%). Target at least 30% burn ratio.`, time: now });
    }

    // Over daily goal
    if (totalIntake > (user.calorieGoal || 2000) && !existing.includes('over_goal')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'over_goal', severity: 'urgent', title: '⚠️ Calorie Goal Exceeded!', message: `You've consumed ${totalIntake} kcal, exceeding your daily goal of ${user.calorieGoal} kcal by ${totalIntake - user.calorieGoal} kcal.`, time: now });
    }

    // Missed meal reminders
    if (hour >= 10 && !log.meals.find(m => m.type === 'breakfast') && !existing.includes('no_breakfast')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'no_breakfast', severity: 'warning', title: '🥣 Missed Breakfast?', message: 'You haven\'t logged breakfast yet. Eating breakfast boosts metabolism for the day!', time: now });
    }
    if (hour >= 15 && !log.meals.find(m => m.type === 'lunch') && !existing.includes('no_lunch')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'no_lunch', severity: 'warning', title: '🍽️ Missed Lunch?', message: 'Lunch hasn\'t been logged today. Skipping meals can slow down your metabolism.', time: now });
    }

    // Great achievement
    if (totalBurnt >= totalIntake * 0.5 && totalIntake > 500 && !existing.includes('great_burn')) {
      newAlerts.push({ id: uid(), userId, date: today, type: 'great_burn', severity: 'success', title: '🏆 Excellent Progress!', message: `You've burned ${Math.round(totalBurnt/totalIntake*100)}% of your intake today. Keep it up!`, time: now });
    }

    if (newAlerts.length > 0) {
      alerts.push(...newAlerts);
      DB.setAlerts(alerts);
      newAlerts.forEach(a => {
        const type = a.severity === 'urgent' ? 'error' : a.severity === 'success' ? 'success' : 'warning';
        showToast(type, a.title, a.message, 7000);
      });
    }
    return newAlerts;
  },

  getUserAlerts(userId, limit = 20) {
    return DB.getAlerts().filter(a => a.userId === userId).slice(-limit).reverse();
  },

  clearAll(userId) {
    const alerts = DB.getAlerts().filter(a => a.userId !== userId);
    DB.setAlerts(alerts);
  },

  unreadCount(userId) {
    const today = todayStr();
    return DB.getAlerts().filter(a => a.userId === userId && a.date === today && !a.read).length;
  },

  markRead(userId) {
    const alerts = DB.getAlerts().map(a => a.userId === userId ? { ...a, read: true } : a);
    DB.setAlerts(alerts);
  },

  sumIntake(log) {
    return log.meals.reduce((s, m) => s + (m.calories || 0), 0);
  },

  sumBurnt(log) {
    return log.exercises.reduce((s, e) => s + (e.caloriesBurnt || 0), 0);
  }
};
