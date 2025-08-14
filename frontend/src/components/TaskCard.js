import React from 'react';
import { Calendar, Clock, Tag, Edit, Trash2, CheckCircle, Circle } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    return taskDate < today && task.status !== 'Completed';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'status-completed';
      case 'In Progress':
        return 'status-progress';
      default:
        return 'status-pending';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'priority-high';
      case 'Medium':
        return 'priority-medium';
      default:
        return 'priority-low';
    }
  };

  const getStatusIcon = (status) => {
    return status === 'Completed' ? (
      <CheckCircle className="h-5 w-5 text-success-600" />
    ) : (
      <Circle className="h-5 w-5 text-gray-400" />
    );
  };

  return (
    <div className={`card p-6 hover:shadow-lg transition-shadow duration-200 ${
      isOverdue(task.dueDate) ? 'border-danger-300 bg-danger-50' : ''
    }`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => onStatusChange(task._id, task.status === 'Completed' ? 'Pending' : 'Completed')}
              className="hover:scale-110 transition-transform"
            >
              {getStatusIcon(task.status)}
            </button>
            <h3 className={`text-lg font-semibold ${
              task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900'
            }`}>
              {task.title}
            </h3>
          </div>
          
          <p className={`text-gray-600 mb-3 ${
            task.status === 'Completed' ? 'line-through' : ''
          }`}>
            {task.description}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className={`${getStatusColor(task.status)}`}>
              {task.status}
            </span>
            <span className={`${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
          </div>
          
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Calendar className="h-4 w-4" />
            <span className={isOverdue(task.dueDate) ? 'text-danger-600 font-medium' : ''}>
              {formatDate(task.dueDate)}
            </span>
            {isOverdue(task.dueDate) && (
              <span className="text-danger-600 text-xs font-medium ml-1">
                (Overdue)
              </span>
            )}
          </div>
        </div>

        {task.tags && task.tags.length > 0 && (
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-gray-400" />
            <div className="flex flex-wrap gap-1">
              {task.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Created: {formatDate(task.createdAt)}</span>
          {task.updatedAt !== task.createdAt && (
            <span>Updated: {formatDate(task.updatedAt)}</span>
          )}
        </div>

        {/* Action buttons row - moved to bottom for better visibility */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={() => onEdit(task)}
            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="Edit task"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard; 