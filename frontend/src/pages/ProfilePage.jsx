import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { User, Calendar, Car, Settings, LogOut, Edit2, Bell, CreditCard } from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);

  const loadBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5002'}/api/bookings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('luxedrive_token')}` }
      });
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      setBookingsError('Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === 'bookings' && user) {
      loadBookings();
    }
  }, [activeTab, user]);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-8 mb-12">
            {/* Profile card */}
            <div className="md:w-1/3">
              <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-white/10 rounded-2xl p-8">
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/10 bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-16 h-16 text-black" />
                      )}
                    </div>
                    <button className="absolute bottom-2 right-2 p-2 bg-amber-500 text-black rounded-full hover:bg-amber-600">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <h1 className="text-2xl font-bold mb-2">{user.name}</h1>
                  <p className="text-gray-400 mb-4">{user.email}</p>
                  
                  <div className="flex gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-lg font-bold">{bookings.length}</div>
                      <div className="text-sm text-gray-400">Bookings</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold">$2,094</div>
                      <div className="text-sm text-gray-400">Total Spent</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold">Gold</div>
                      <div className="text-sm text-gray-400">Member</div>
                    </div>
                  </div>
                  
                  <button
                    onClick={logout}
                    className="w-full py-3 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/10 transition-all flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="md:w-2/3">
              {/* Tabs */}
              <div className="flex gap-2 p-1 bg-white/5 rounded-xl mb-8">
                {[
                  { id: 'bookings', label: 'My Bookings', icon: <Calendar className="w-4 h-4" /> },
                  { id: 'profile', label: 'Edit Profile', icon: <User className="w-4 h-4" /> },
                  { id: 'preferences', label: 'Preferences', icon: <Settings className="w-4 h-4" /> },
                  { id: 'payment', label: 'Payment Methods', icon: <CreditCard className="w-4 h-4" /> }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
                      activeTab === tab.id 
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-semibold' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-white/10 rounded-2xl p-8">
                {activeTab === 'bookings' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold mb-6">My Bookings</h2>
                    {loadingBookings ? (
                      <div className="text-gray-400">Loading bookings...</div>
                    ) : bookingsError ? (
                      <div className="text-red-400">{bookingsError}</div>
                    ) : bookings.length === 0 ? (
                      <div className="text-gray-400">You have no bookings yet.</div>
                    ) : (
                      bookings.map(booking => (
                        <div key={booking.id} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                          <img src={booking.car?.image || booking.car} alt={booking.car?.name || booking.car} className="w-24 h-16 object-cover rounded-lg" />
                          <div className="flex-1">
                            <h3 className="font-semibold">{booking.car?.name || booking.car}</h3>
                            <p className="text-sm text-gray-400">Booking Date: {new Date(booking.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              booking.status === 'confirmed' 
                                ? 'bg-emerald-500/20 text-emerald-400' 
                                : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {booking.status}
                            </span>
                            <p className="text-lg font-bold mt-2">${booking.total}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-gray-400 mb-2 block">Full Name</label>
                        <input 
                          type="text" 
                          defaultValue={user.name}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-400 mb-2 block">Email</label>
                        <input 
                          type="email" 
                          defaultValue={user.email}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-400 mb-2 block">Phone Number</label>
                        <input 
                          type="tel" 
                          placeholder="+1 (555) 123-4567"
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-400 mb-2 block">Date of Birth</label>
                        <input 
                          type="date" 
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                    </div>
                    <button className="mt-6 px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-500 transition-all">
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProfilePage;