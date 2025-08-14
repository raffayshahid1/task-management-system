const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimetype: String,
  size: Number,
  url: String,
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: true });

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Task description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit', 'admin'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  tags: [{
    type: String,
    trim: true
  }],
  isShared: {
    type: Boolean,
    default: false
  },
  attachments: [attachmentSchema]
}, {
  timestamps: true
});

// Index for better search performance
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ owner: 1, status: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ 'sharedWith.user': 1 });
taskSchema.index({ isShared: 1 });

// Virtual for checking if user has access
taskSchema.virtual('hasAccess').get(function() {
  return function(userId) {
    return this.owner.toString() === userId.toString() || 
           this.sharedWith.some(share => share.user.toString() === userId.toString());
  };
});

// Virtual for checking user permissions
taskSchema.virtual('userPermission').get(function() {
  return function(userId) {
    if (this.owner.toString() === userId.toString()) {
      return 'admin';
    }
    const share = this.sharedWith.find(s => s.user.toString() === userId.toString());
    return share ? share.permission : null;
  };
});

module.exports = mongoose.model('Task', taskSchema); 