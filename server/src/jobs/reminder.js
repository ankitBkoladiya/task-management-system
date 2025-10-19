const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const { sendMail } = require('../utils/email');

const scheduleDailyReminders = () => {
  // Run every day at 8:00 AM server time
  cron.schedule('0 8 * * *', async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dueTasks = await Task.find({ dueDate: { $gte: today, $lt: tomorrow }, status: { $ne: 'Completed' } });

      const usersMap = new Map();
      for (const task of dueTasks) {
        const userId = String(task.user);
        if (!usersMap.has(userId)) {
          const user = await User.findById(userId);
          if (user) usersMap.set(userId, { user, tasks: [] });
        }
        const entry = usersMap.get(userId);
        if (entry) entry.tasks.push(task);
      }

      for (const { user, tasks } of usersMap.values()) {
        if (!user.email || tasks.length === 0) continue;
        const list = tasks.map((t) => `- ${t.title} (due today)`).join('\n');
        await sendMail({
          to: user.email,
          subject: 'Task reminders for today',
          text: `You have tasks due today:\n\n${list}`,
          html: `<p>You have tasks due today:</p><ul>${tasks.map((t) => `<li>${t.title}</li>`).join('')}</ul>`,
        }).catch(() => {});
      }

      // eslint-disable-next-line no-console
      console.log(`[cron] Reminder emails sent: ${dueTasks.length} tasks`);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[cron] Reminder job failed', e);
    }
  });
};

module.exports = { scheduleDailyReminders };
