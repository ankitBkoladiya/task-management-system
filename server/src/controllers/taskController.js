const path = require('path');
const fs = require('fs');
const { Parser } = require('json2csv');
const Task = require('../models/Task');
const User = require('../models/User');
const { ensureDir } = require('../utils/fs');
const { sendMail } = require('../utils/email');

exports.createTask = async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const task = await Task.create({ user: req.user.id, title, description, dueDate });

    if (req.file) {
      const userDir = path.join(process.cwd(), 'server', 'uploads', String(req.user.id), String(task._id));
      await ensureDir(userDir);
      const dest = path.join(userDir, req.file.filename);
      await fs.promises.rename(req.file.path, dest);
      task.fileUrl = `${process.env.SERVER_URL || 'http://localhost:5000'}/uploads/${req.user.id}/${task._id}/${req.file.filename}`;
      await task.save();
    }

    // Email notification
    const user = await User.findById(req.user.id);
    if (user?.email) {
      sendMail({
        to: user.email,
        subject: `Task created: ${task.title}`,
        text: `Your task '${task.title}' has been created. Due: ${task.dueDate || 'N/A'}`,
        html: `<p>Your task <b>${task.title}</b> has been created. Due: ${task.dueDate || 'N/A'}</p>`,
      }).catch(() => {});
    }

    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ message: 'Create task failed' });
  }
};

exports.listTasks = async (req, res) => {
  try {
    const { status, due } = req.query;
    const q = { user: req.user.id };
    if (status) q.status = status;
    if (due) {
      const date = new Date(due);
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      q.dueDate = { $gte: date, $lt: next };
    }
    const tasks = await Task.find(q).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ message: 'List tasks failed' });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Not found' });
    res.json(task);
  } catch (e) {
    res.status(500).json({ message: 'Get task failed' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Not found' });
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;

    if (req.file) {
      const userDir = path.join(process.cwd(), 'server', 'uploads', String(req.user.id), String(task._id));
      await ensureDir(userDir);
      const dest = path.join(userDir, req.file.filename);
      await fs.promises.rename(req.file.path, dest);
      task.fileUrl = `${process.env.SERVER_URL || 'http://localhost:5000'}/uploads/${req.user.id}/${task._id}/${req.file.filename}`;
    }

    await task.save();

    // If status updated to Completed -> email
    if (status === 'Completed') {
      const user = await User.findById(req.user.id);
      if (user?.email) {
        sendMail({
          to: user.email,
          subject: `Task completed: ${task.title}`,
          text: `Your task '${task.title}' is marked as Completed.`,
          html: `<p>Your task <b>${task.title}</b> is marked as <b>Completed</b>.</p>`,
        }).catch(() => {});
      }
    }

    // Socket.io notify
    const io = req.app.get('io');
    io?.emit('task:updated', { id: task._id, status: task.status });

    res.json(task);
  } catch (e) {
    res.status(500).json({ message: 'Update task failed' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: 'Delete task failed' });
  }
};

exports.exportCsv = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    const fields = [
      { label: 'Task ID', value: '_id' },
      { label: 'Title', value: 'title' },
      { label: 'Status', value: 'status' },
      { label: 'Created Date', value: (row) => row.createdAt?.toISOString?.() },
      { label: 'Due Date', value: (row) => (row.dueDate ? new Date(row.dueDate).toISOString() : '') },
    ];
    const parser = new Parser({ fields });
    const csv = parser.parse(tasks);
    res.header('Content-Type', 'text/csv');
    res.attachment('tasks.csv');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ message: 'Export CSV failed' });
  }
};
