import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Tasks() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' });
  const [error, setError] = useState('');

  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('/tasks', config);
      setTasks(res.data);
    } catch (err) {
      setError('Failed to fetch tasks');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/tasks', form, config);
      setTasks([res.data, ...tasks]);
      setForm({ title: '', description: '', priority: 'medium' });
    } catch (err) {
      setError('Failed to create task');
    }
  };

  const toggleComplete = async (task) => {
    try {
      const res = await axios.put(`/tasks/${task._id}`, { completed: !task.completed }, config);
      setTasks(tasks.map(t => t._id === task._id ? res.data : t));
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`/tasks/${id}`, config);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <h2>Welcome, {user?.username}! 👋</h2>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleCreate} className="task-form">
        <input type="text" placeholder="Task title" value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })} required />
        <input type="text" placeholder="Description (optional)" value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })} />
        <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      <div className="task-list">
        {tasks.length === 0 && <p className="no-tasks">No tasks yet. Add one above!</p>}
        {tasks.map(task => (
          <div key={task._id} className={`task-card ${task.completed ? 'completed' : ''} priority-${task.priority}`}>
            <div className="task-info">
              <h3>{task.title}</h3>
              {task.description && <p>{task.description}</p>}
              <span className={`badge ${task.priority}`}>{task.priority}</span>
            </div>
            <div className="task-actions">
              <button onClick={() => toggleComplete(task)}>
                {task.completed ? '↩ Undo' : '✔ Done'}
              </button>
              <button onClick={() => deleteTask(task._id)} className="delete-btn">🗑 Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}