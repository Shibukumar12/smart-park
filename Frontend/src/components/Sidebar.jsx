import React from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ParkingSquare, 
  History, 
  LogOut, 
  User, 
  Settings, 
  HelpCircle,
  Menu,
  X,
  Camera
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Parking Slots', icon: ParkingSquare, path: '/slots' },
    { name: 'Bookings', icon: History, path: '/bookings' },
    { name: 'Profile', icon: User, path: '/profile' },
  ];

  const bottomItems = [
    { name: 'Settings', icon: Settings, path: '/settings' },
    { name: 'Help', icon: HelpCircle, path: '/help' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`fixed top-0 left-0 h-full w-72 glass-dark z-50 flex flex-col p-6 transition-all duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-green to-neon-blue flex items-center justify-center glow-green">
            <ParkingSquare size={24} className="text-dark-900" />
          </div>
          <h1 className="text-xl font-bold tracking-tight neon-green">SmartPark</h1>
          <button onClick={toggleSidebar} className="ml-auto lg:hidden text-gray-400">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `sidebar-item flex items-center gap-3 px-4 py-3 text-gray-400 font-medium ${isActive ? 'active' : ''}`
              }
              onClick={() => { if(window.innerWidth < 1024) toggleSidebar(); }}
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
          
          <div className="pt-8 pb-4">
            <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-widest">Support</p>
          </div>

          {bottomItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `sidebar-item flex items-center gap-3 px-4 py-3 text-gray-400 font-medium ${isActive ? 'active' : ''}`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 mb-6">
            <img src={user?.avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-neon-green/30" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-neon-red hover:bg-neon-red/10 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
