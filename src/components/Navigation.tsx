import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { GraduationCap, Search, Package, ShoppingBag, Utensils, Mic, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Navigation: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isListening, setIsListening] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cart } = useCart();

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    if (val.trim() === '') {
      navigate('/menu');
    } else {
      navigate(`/menu?q=${encodeURIComponent(val)}`);
    }
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      handleSearchChange(speechResult);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-container">
        
        {/* Left: Logo (VIIT [Icon] Eats) */}
        <div className="nav-left">
          <NavLink to="/" className="nav-logo" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '1.4rem' }}>VIIT</span>
            <GraduationCap className="logo-icon" size={28} />
            <span style={{ fontSize: '1.4rem' }}>Eats</span>
          </NavLink>
        </div>

        {/* Action Area (Strict Order: Search -> Links -> Cart -> Theme -> Profile -> Logout) */}
        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          
          {/* 1. Search Bar */}
          {user.role === 'user' && (
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSearchChange(searchTerm); }}
              className="nav-search-form"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                background: 'var(--bg-main)', 
                borderRadius: 'var(--radius-full)', 
                padding: '0.5rem 1.2rem', 
                border: '1px solid var(--surface-border)',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
              }}
            >
              <Search size={18} style={{ color: 'var(--text-muted)', marginRight: '0.6rem' }} />
              <input 
                type="text" 
                placeholder={isListening ? "Listening..." : "Search food..."}
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                style={{ background: 'transparent', border: 'none', outline: 'none', width: '220px', fontSize: '0.95rem' }} 
              />
              {!searchTerm && (
                <button type="button" onClick={startVoiceSearch} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}>
                   <Mic size={16} style={{ color: isListening ? 'var(--danger)' : 'var(--text-muted)' }} />
                </button>
              )}
              {searchTerm && (
                <button type="button" onClick={() => handleSearchChange('')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}>
                  <X size={16} style={{ color: 'var(--text-muted)' }} />
                </button>
              )}
            </form>
          )}

          {/* 2. Primary Links (Menu/Orders) */}
          <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {user.role === 'admin' ? (
              <>
                <NavLink to="/admin/dashboard" className={({isActive}) => `nav-action-btn ${isActive ? 'active' : ''}`}><Package size={20} /> Dashboard</NavLink>
                <NavLink to="/admin/menu" className={({isActive}) => `nav-action-btn ${isActive ? 'active' : ''}`}><ShoppingBag size={20} /> Menu</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/menu" className={({isActive}) => `nav-action-btn ${isActive ? 'active' : ''}`}><Utensils size={20} /> Menu</NavLink>
                <NavLink to="/orders" className={({isActive}) => `nav-action-btn ${isActive ? 'active' : ''}`}><Package size={20} /> Orders</NavLink>
              </>
            )}
          </div>

          {/* 3. Cart Icon (Only for users) */}
          {user.role === 'user' && (
            <NavLink to="/cart" className="nav-action-btn cart-nav-icon" style={{ padding: '0.5rem', position: 'relative' }}>
              <ShoppingBag size={22} style={{ color: cartItemsCount > 0 ? 'var(--primary)' : 'inherit' }} />
              {cartItemsCount > 0 && <div className="cart-nav-badge" style={{ position: 'absolute', top: '-2px', right: '-2px', background: 'var(--primary)', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{cartItemsCount}</div>}
            </NavLink>
          )}

          {/* 4. Theme Toggle (Seamless, no divider) */}
          <ThemeToggle />

          {/* 5. Profile Pill (Edit Context) */}
          <NavLink to="/profile" className="profile-pill-link" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-full)', background: 'var(--surface)', border: '1px solid var(--surface-border)', textDecoration: 'none', transition: 'all 0.2s ease' }}>
            {user?.profile_picture ? (
              <img src={user.profile_picture} alt="Profile" style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{user?.name?.charAt(0)}</div>
            )}
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>{user?.name}</span>
          </NavLink>
          
          {/* 6. Logout (Rightmost) */}
          <button onClick={logout} className="nav-action-btn text-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
             Logout
          </button>

        </div>
      </div>
    </nav>
  );
};
