// import React, { useState } from 'react';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../../context/AuthContext';
// import { useTheme } from '../../context/ThemeContext';
// import { 
//   MagnifyingGlassIcon, 
//   PlusIcon, 
//   UserCircleIcon,
//   ArrowRightOnRectangleIcon,
//   HomeIcon,
//   HeartIcon,
//   ArchiveBoxIcon,
//   DocumentTextIcon,
//   SparklesIcon,
//   ChartBarIcon,
//   Bars3Icon,
//   XMarkIcon,
//   CogIcon,
//   SunIcon,
//   MoonIcon,
//   TrashIcon
// } from '@heroicons/react/24/outline';

// const Navbar = () => {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
//   const { darkMode, toggleDarkMode } = useTheme();

//   const navItems = [
//     { path: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
//     { path: '/items', icon: DocumentTextIcon, label: 'Notes' },
//     { path: '/search', icon: SparklesIcon, label: 'AI Search' },
//     { path: '/analytics', icon: ChartBarIcon, label: 'Analytics' },
//   ];

//   const secondaryNavItems = [
//     { path: '/favorites', icon: HeartIcon, label: 'Favorites' },
//     { path: '/archived', icon: ArchiveBoxIcon, label: 'Archived' },
//     { path: '/trash', icon: TrashIcon, label: 'Trash' },
//   ];

//   const isActive = (path) => location.pathname === path;

//   return (
//     <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-white/10">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex justify-between items-center h-16">
//           {/* Logo */}
//           <motion.div
//             initial={{ opacity: 0, x: -20 }}
//             animate={{ opacity: 1, x: 0 }}
//             className="flex items-center space-x-2 cursor-pointer flex-shrink-0"
//             onClick={() => navigate('/dashboard')}
//           >
//             <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg animate-float flex items-center justify-center">
//               <span className="text-white text-sm font-bold">K</span>
//             </div>
//             <span className="text-xl font-bold gradient-text hidden sm:inline">Knowledge OS</span>
//           </motion.div>

//           {/* Desktop Navigation - Primary */}
//           <div className="hidden md:flex items-center space-x-1">
//             {navItems.map((item) => (
//               <Link
//                 key={item.path}
//                 to={item.path}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
//                   isActive(item.path)
//                     ? 'bg-primary/20 text-primary border border-primary/30'
//                     : 'text-gray-300 hover:text-white hover:bg-white/10'
//                 }`}
//               >
//                 <item.icon className="w-4 h-4" />
//                 <span className="text-sm">{item.label}</span>
//               </Link>
//             ))}
//           </div>

//           {/* Right Section */}
//           <div className="flex items-center space-x-2">
//             {/* Secondary Nav Items (Desktop) */}
//             <div className="hidden md:flex items-center space-x-1 border-l border-white/10 pl-3 ml-1">
//               {secondaryNavItems.map((item) => (
//                 <Link
//                   key={item.path}
//                   to={item.path}
//                   className={`p-2 rounded-lg transition-all duration-300 ${
//                     isActive(item.path)
//                       ? 'bg-primary/20 text-primary'
//                       : 'text-gray-400 hover:text-white hover:bg-white/10'
//                   }`}
//                   title={item.label}
//                 >
//                   <item.icon className="w-4 h-4" />
//                 </Link>
//               ))}
//             </div>

//             {/* Search Button - Mobile */}
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => navigate('/search')}
//               className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
//             >
//               <MagnifyingGlassIcon className="w-5 h-5" />
//             </motion.button>
            
//             {/* New Note Button */}
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => navigate('/items/new')}
//               className="btn-primary !px-3 !py-2 text-sm hidden sm:flex items-center space-x-2"
//             >
//               <PlusIcon className="w-4 h-4" />
//               <span>New Note</span>
//             </motion.button>

//             {/* Theme Toggle */}
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={toggleDarkMode}
//               className="p-2 rounded-lg hover:bg-white/10 transition-colors"
//               title={darkMode ? 'Light Mode' : 'Dark Mode'}
//             >
//               {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
//             </motion.button>

           

//             {/* User Menu */}
// <div className="relative">
//   <button
//     onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
//     className="flex items-center space-x-2 glass px-2 py-1.5 rounded-xl hover:bg-white/10 transition-all"
//   >
//     <UserCircleIcon className="w-6 h-6 text-primary" />
//     <span className="text-sm hidden sm:inline">{user?.name?.split(' ')[0]}</span>
//   </button>
  
//   <AnimatePresence>
//     {isUserMenuOpen && (
//       <motion.div
//         initial={{ opacity: 0, y: -10 }}
//         animate={{ opacity: 1, y: 0 }}
//         exit={{ opacity: 0, y: -10 }}
//         className="absolute right-0 mt-2 w-56 glass-card rounded-xl overflow-hidden z-50"
//       >
//         <div className="p-2">
//           <div className="px-4 py-3 border-b border-white/10 mb-2">
//             <p className="text-sm font-semibold">{user?.name}</p>
//             <p className="text-xs text-gray-400 truncate">{user?.email}</p>
//           </div>
          
//           {/* Profile Link */}
//           <Link
//             to="/profile"
//             onClick={() => setIsUserMenuOpen(false)}
//             className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-white/10 transition-colors rounded-lg"
//           >
//             <UserCircleIcon className="w-4 h-4" />
//             <span className="text-sm">Profile</span>
//           </Link>
          
//           {/* Settings Link */}
//           <Link
//             to="/settings"
//             onClick={() => setIsUserMenuOpen(false)}
//             className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-white/10 transition-colors rounded-lg"
//           >
//             <CogIcon className="w-4 h-4" />
//             <span className="text-sm">Settings</span>
//           </Link>
          
//           {/* Divider */}
//           <div className="h-px bg-white/10 my-2" />
          
//           {/* Logout Button */}
//           <button
//             onClick={() => {
//               logout();
//               setIsUserMenuOpen(false);
//             }}
//             className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:bg-white/10 transition-colors rounded-lg"
//           >
//             <ArrowRightOnRectangleIcon className="w-4 h-4" />
//             <span className="text-sm">Logout</span>
//           </button>
//         </div>
//       </motion.div>
//     )}
//   </AnimatePresence>
// </div>

//             {/* Mobile menu button */}
//             <button
//               onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//               className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
//             >
//               {isMobileMenuOpen ? (
//                 <XMarkIcon className="w-6 h-6" />
//               ) : (
//                 <Bars3Icon className="w-6 h-6" />
//               )}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       <AnimatePresence>
//         {isMobileMenuOpen && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: 'auto' }}
//             exit={{ opacity: 0, height: 0 }}
//             className="md:hidden glass border-t border-white/10 overflow-hidden"
//           >
//             <div className="p-4 space-y-1">
//               {/* Primary Nav Items */}
//               {navItems.map((item) => (
//                 <Link
//                   key={item.path}
//                   to={item.path}
//                   onClick={() => setIsMobileMenuOpen(false)}
//                   className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
//                     isActive(item.path)
//                       ? 'bg-primary/20 text-primary'
//                       : 'text-gray-300 hover:text-white hover:bg-white/10'
//                   }`}
//                 >
//                   <item.icon className="w-5 h-5" />
//                   <span>{item.label}</span>
//                 </Link>
//               ))}
              
//               {/* Divider */}
//               <div className="h-px bg-white/10 my-2" />
              
//               {/* Secondary Nav Items */}
//               {secondaryNavItems.map((item) => (
//                 <Link
//                   key={item.path}
//                   to={item.path}
//                   onClick={() => setIsMobileMenuOpen(false)}
//                   className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
//                     isActive(item.path)
//                       ? 'bg-primary/20 text-primary'
//                       : 'text-gray-300 hover:text-white hover:bg-white/10'
//                   }`}
//                 >
//                   <item.icon className="w-5 h-5" />
//                   <span>{item.label}</span>
//                 </Link>
//               ))}
              
//               {/* New Note Button in Mobile */}
//               <button
//                 onClick={() => {
//                   navigate('/items/new');
//                   setIsMobileMenuOpen(false);
//                 }}
//                 className="w-full flex items-center justify-center space-x-2 btn-primary mt-3"
//               >
//                 <PlusIcon className="w-4 h-4" />
//                 <span>New Note</span>
//               </button>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </nav>
//   );
// };

// export default Navbar;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { profileAPI } from '../../services/api';
import { 
  MagnifyingGlassIcon, 
  PlusIcon, 
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon,
  HeartIcon,
  ArchiveBoxIcon,
  DocumentTextIcon,
  SparklesIcon,
  ChartBarIcon,
  Bars3Icon,
  XMarkIcon,
  CogIcon,
  SunIcon,
  MoonIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const [avatar, setAvatar] = useState(null);

  // Fetch user profile to get avatar
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await profileAPI.getProfile();
        if (response.data.data.avatar) {
          setAvatar(response.data.data.avatar);
        }
      } catch (error) {
        console.log('No avatar found, using default');
      }
    };
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const navItems = [
    { path: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
    { path: '/items', icon: DocumentTextIcon, label: 'Notes' },
    { path: '/search', icon: SparklesIcon, label: 'AI Search' },
    { path: '/analytics', icon: ChartBarIcon, label: 'Analytics' },
  ];

  const secondaryNavItems = [
    { path: '/favorites', icon: HeartIcon, label: 'Favorites' },
    { path: '/archived', icon: ArchiveBoxIcon, label: 'Archived' },
    { path: '/trash', icon: TrashIcon, label: 'Trash' },
  ];

  const isActive = (path) => location.pathname === path;

  // Get avatar URL - uploaded image, or generated initials, or default icon
  const getAvatarUrl = () => {
    if (avatar) {
      return avatar;
    }
    // Generate initials avatar using ui-avatars.com
    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
    return `https://ui-avatars.com/api/?name=${initials}&background=6C63FF&color=fff&size=40&bold=true`;
  };

  return (
    <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2 cursor-pointer flex-shrink-0"
            onClick={() => navigate('/dashboard')}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg animate-float flex items-center justify-center">
              <span className="text-white text-sm font-bold">K</span>
            </div>
            <span className="text-xl font-bold gradient-text hidden sm:inline">Knowledge OS</span>
          </motion.div>

          {/* Desktop Navigation - Primary */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                  isActive(item.path)
                    ? 'bg-primary/20 text-primary border border-primary/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-2">
            {/* Secondary Nav Items (Desktop) */}
            <div className="hidden md:flex items-center space-x-1 border-l border-white/10 pl-3 ml-1">
              {secondaryNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-primary/20 text-primary'
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                  title={item.label}
                >
                  <item.icon className="w-4 h-4" />
                </Link>
              ))}
            </div>

            {/* Search Button - Mobile */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/search')}
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
            </motion.button>
            
            {/* New Note Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/items/new')}
              className="btn-primary !px-3 !py-2 text-sm hidden sm:flex items-center space-x-2"
            >
              <PlusIcon className="w-4 h-4" />
              <span>New Note</span>
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
            >
              {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </motion.button>

            {/* User Menu with Avatar */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 glass px-2 py-1.5 rounded-xl hover:bg-white/10 transition-all"
              >
                {/* Avatar Image - Shows real uploaded avatar or generated initials */}
                <img
                  src={getAvatarUrl()}
                  alt={user?.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="text-sm hidden sm:inline">{user?.name?.split(' ')[0]}</span>
              </button>
              
              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-56 glass-card rounded-xl overflow-hidden z-50"
                  >
                    <div className="p-2">
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 mb-2">
                        <img
                          src={getAvatarUrl()}
                          alt={user?.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold">{user?.name}</p>
                          <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        </div>
                      </div>
                      
                      {/* Profile Link */}
                      <Link
                        to="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-white/10 transition-colors rounded-lg"
                      >
                        <UserCircleIcon className="w-4 h-4" />
                        <span className="text-sm">Profile</span>
                      </Link>
                      
                      {/* Settings Link */}
                      <Link
                        to="/settings"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-gray-300 hover:bg-white/10 transition-colors rounded-lg"
                      >
                        <CogIcon className="w-4 h-4" />
                        <span className="text-sm">Settings</span>
                      </Link>
                      
                      {/* Divider */}
                      <div className="h-px bg-white/10 my-2" />
                      
                      {/* Logout Button */}
                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:bg-white/10 transition-colors rounded-lg"
                      >
                        <ArrowRightOnRectangleIcon className="w-4 h-4" />
                        <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/10 overflow-hidden"
          >
            <div className="p-4 space-y-1">
              {/* Primary Nav Items */}
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-primary/20 text-primary'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
              
              {/* Divider */}
              <div className="h-px bg-white/10 my-2" />
              
              {/* Secondary Nav Items */}
              {secondaryNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-primary/20 text-primary'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
              
              {/* New Note Button in Mobile */}
              <button
                onClick={() => {
                  navigate('/items/new');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 btn-primary mt-3"
              >
                <PlusIcon className="w-4 h-4" />
                <span>New Note</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;