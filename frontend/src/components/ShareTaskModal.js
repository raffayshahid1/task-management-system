import React, { useEffect, useState } from 'react';
import { usersAPI, tasksAPI } from '../services/api';
import { Search, X } from 'lucide-react';

const ShareTaskModal = ({ task, onClose, onShared }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(task?.sharedWith || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      try {
        const res = await usersAPI.search(query.trim());
        setResults(res.data.users || []);
      } catch (e) {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(run);
  }, [query]);

  const addUser = (user) => {
    if (selected.some(s => s.user === user._id)) return;
    setSelected(prev => [...prev, { user: user._id, permission: 'view', username: user.username, email: user.email }]);
  };

  const removeUser = (userId) => {
    setSelected(prev => prev.filter(s => s.user !== userId));
  };

  const changePermission = (userId, perm) => {
    setSelected(prev => prev.map(s => s.user === userId ? { ...s, permission: perm } : s));
  };

  const handleShare = async () => {
    try {
      setLoading(true);
      await tasksAPI.share(task._id, selected.map(({ user, permission }) => ({ user, permission })));
      onShared && onShared();
      onClose();
    } catch (e) {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-xl bg-white rounded-lg shadow">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">Share Task</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search users</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input className="input pl-10" placeholder="Type name or email" value={query} onChange={(e)=>setQuery(e.target.value)} />
            </div>
            {results.length > 0 && (
              <div className="mt-2 border rounded-lg max-h-48 overflow-auto">
                {results.map(u => (
                  <button key={u._id} onClick={() => addUser(u)} className="w-full text-left p-2 hover:bg-gray-50 flex items-center justify-between">
                    <span className="text-sm text-gray-800">{u.username} <span className="text-gray-500">({u.email})</span></span>
                    <span className="text-xs text-primary-600">Add</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {selected.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">People with access</div>
              <div className="space-y-2">
                {selected.map(s => (
                  <div key={s.user} className="flex items-center justify-between border rounded-lg p-2">
                    <div className="text-sm text-gray-800">{s.username || s.user} <span className="text-gray-500">{s.email}</span></div>
                    <div className="flex items-center gap-2">
                      <select className="input py-1" value={s.permission} onChange={(e)=>changePermission(s.user, e.target.value)}>
                        <option value="view">View</option>
                        <option value="edit">Edit</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button onClick={()=>removeUser(s.user)} className="btn-secondary">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="p-4 border-t flex justify-end gap-2">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleShare} disabled={loading}>{loading ? 'Sharing...' : 'Share'}</button>
        </div>
      </div>
    </div>
  );
};

export default ShareTaskModal;