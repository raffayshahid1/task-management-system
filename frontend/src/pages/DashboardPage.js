import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import { Plus, LogOut, User, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import ProgressBar from '../components/ProgressBar';
import SearchAndFilters from '../components/SearchAndFilters';
import NotificationsPanel from '../components/NotificationsPanel';
import ShareTaskModal from '../components/ShareTaskModal';
import AttachmentsModal from '../components/AttachmentsModal';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

const DashboardPage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    progressPercentage: 0
  });
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [shareTask, setShareTask] = useState(null);
  const [attachmentsTask, setAttachmentsTask] = useState(null);

  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const { theme, toggleTheme, isDark } = useTheme();

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
      fetchStats();
    }
  }, [isAuthenticated, searchTerm, statusFilter, priorityFilter, sortBy, sortOrder]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: priorityFilter !== 'all' ? priorityFilter : undefined,
        sortBy,
        sortOrder
      };

      const response = await tasksAPI.getAll(params);
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await tasksAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      setFormLoading(true);
      await tasksAPI.create(taskData);
      toast.success('Task created successfully!');
      setShowTaskForm(false);
      fetchTasks();
      fetchStats();
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateTask = async (taskData) => {
    try {
      setFormLoading(true);
      await tasksAPI.update(editingTask._id, taskData);
      toast.success('Task updated successfully!');
      setShowTaskForm(false);
      setEditingTask(null);
      fetchTasks();
      fetchStats();
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(taskId);
        toast.success('Task deleted successfully!');
        fetchTasks();
        fetchStats();
      } catch (error) {
        console.error('Error deleting task:', error);
        toast.error('Failed to delete task');
      }
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const task = tasks.find(t => t._id === taskId);
      if (task) {
        await tasksAPI.update(taskId, { ...task, status: newStatus });
        fetchTasks();
        fetchStats();
        toast.success(`Task marked as ${newStatus}`);
      }
    } catch (error) {
      console.error('Error updating task status:', error);
      toast.error('Failed to update task status');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleCancelForm = () => {
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="navbar shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Task Manager</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleTheme} 
                className="p-2 rounded-lg hover:bg-opacity-80 transition-colors duration-200" 
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
                title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              >
                {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-600" />}
              </button>
              <NotificationsPanel />
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <User className="h-4 w-4" />
                <span>{user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 hover:opacity-80 transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Section */}
        <div className="mb-8">
          <ProgressBar stats={stats} />
        </div>

        {/* Search and Filters */}
        <SearchAndFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          onClearFilters={handleClearFilters}
        />

        {/* Add Task Button */}
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => setShowTaskForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Add New Task
          </button>
        </div>

        {/* Task Form Modal */}
        {showTaskForm && (
          <div className="modal-overlay fixed inset-0 flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-2xl">
              <TaskForm
                task={editingTask}
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                onCancel={handleCancelForm}
                loading={formLoading}
              />
            </div>
          </div>
        )}

        {/* Share Task Modal */}
        {shareTask && (
          <ShareTaskModal
            task={shareTask}
            onClose={() => setShareTask(null)}
            onShared={() => {
              toast.success('Task shared successfully');
              fetchTasks();
            }}
          />
        )}

        {/* Attachments Modal */}
        {attachmentsTask && (
          <AttachmentsModal
            task={attachmentsTask}
            onClose={() => setAttachmentsTask(null)}
            onChanged={() => {
              setAttachmentsTask(null);
              fetchTasks();
            }}
          />
        )}

        {/* Tasks List */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: 'var(--accent-primary)' }}></div>
              <p className="mt-4" style={{ color: 'var(--text-secondary)' }}>Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No tasks found</h3>
              <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Get started by creating your first task'}
              </p>
              {!searchTerm && statusFilter === 'all' && priorityFilter === 'all' && (
                <button
                  onClick={() => setShowTaskForm(true)}
                  className="btn-primary"
                >
                  Create Your First Task
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {tasks.map((task) => {
                return (
                <div key={task._id} className="relative">
                  <TaskCard
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                  {/* Share and Attachment buttons - positioned to avoid conflicts */}
                  <div className="absolute top-2 right-2 flex gap-2 z-10">
                    <button
                      onClick={() => {
                        setShareTask(task);
                      }}
                      className="p-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg text-gray-700 hover:text-blue-600 shadow-md transition-colors cursor-pointer"
                      title="Share task"
                      style={{ zIndex: 20 }}
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setAttachmentsTask(task);
                      }}
                      className="p-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg text-gray-700 hover:text-blue-600 shadow-md transition-colors cursor-pointer"
                      title="Attachments"
                      style={{ zIndex: 20 }}
                    >
                      📎
                    </button>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage; 