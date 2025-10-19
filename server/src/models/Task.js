const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending', index: true },
    dueDate: { type: Date, index: true },
    fileUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', TaskSchema);
