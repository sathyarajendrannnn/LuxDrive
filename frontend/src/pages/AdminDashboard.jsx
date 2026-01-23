import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: '', brand: '', price: '' });

  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5002';
  const token = localStorage.getItem('luxedrive_token');

  if (user?.role !== 'admin') return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-gray-400">You must be an admin to access this page.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
  const loadCars = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/cars`);
      const data = await res.json();
      setCars(data);
    } catch (err) {
      setError('Failed to load cars');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadCars(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this car?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/cars/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed');
      setCars(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/cars`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...form, price: parseInt(form.price,10) }) });
      if (!res.ok) { const j=await res.json().catch(()=>({})); throw new Error(j.error||'Failed'); }
      const newCar = await res.json();
      setCars(prev => [newCar, ...prev]);
      setForm({ name: '', brand: '', price: '' });
    } catch (err) {
      alert(err.message || 'Create failed');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

          <div className="mb-8">
            <form onSubmit={handleCreate} className="flex gap-2">
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name" className="px-4 py-2 rounded bg-white/5" required />
              <input value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})} placeholder="Brand" className="px-4 py-2 rounded bg-white/5" required />
              <input value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="Price" type="number" className="px-4 py-2 rounded bg-white/5" required />
              <button type="submit" className="px-4 py-2 bg-amber-500 text-black rounded">Create</button>
            </form>
          </div>

          {loading ? <div>Loading...</div> : error ? <div className="text-red-400">{error}</div> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cars.map(c => (
                <div key={c.id} className="p-4 bg-white/5 rounded flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{c.brand} {c.name}</div>
                    <div className="text-sm text-gray-400">${c.price} / day</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={()=>navigator.clipboard.writeText(c.id)} className="px-3 py-2 bg-white/5 rounded">Copy ID</button>
                    <button onClick={()=>handleDelete(c.id)} className="px-3 py-2 bg-red-600 text-black rounded">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;