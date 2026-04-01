import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { DB } from '../../services/db';
import { MenuItem } from '../../types';
import { FoodCard } from '../../components/FoodCard';
import { Coffee, Utensils, Calendar, LayoutGrid, List } from 'lucide-react';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

export const Menu: React.FC = () => {
  const { user } = useAuth();
  const [dietMode, setDietMode] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [activeDay, setActiveDay] = useState<typeof DAYS[number]>('monday');
  const [currentHour, setCurrentHour] = useState(new Date().getHours());
  const [activeCategory, setActiveCategory] = useState<'breakfast' | 'lunch'>(currentHour < 12 ? 'breakfast' : 'lunch');
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('preferredViewMode') as 'grid' | 'list') || 'list';
  });

  const handleViewToggle = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('preferredViewMode', mode);
  };
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  useEffect(() => {
    // Set current active day if valid, otherwise monday
    const dayIndex = new Date().getDay();
    if (dayIndex >= 1 && dayIndex <= 6) {
      setActiveDay(DAYS[dayIndex - 1]);
    }

    // Live update the greeting time to prevent frozen greetings on idle tabs
    const interval = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchMenu = async () => {
      const menu = await DB.getMenu();
      setMenuItems(menu.filter(m => m.day === activeDay));
    };
    fetchMenu();
    
    // Auto-refresh menu to get latest ratings every 30 minutes
    const ratingsRefresh = setInterval(fetchMenu, 30 * 60 * 1000); // 30 mins
    
    return () => clearInterval(ratingsRefresh);
  }, [activeDay]);
  
  let displayingItems = menuItems.filter(m => m.category === activeCategory);
  if (dietMode === 'veg') displayingItems = displayingItems.filter(m => m.is_veg === true || (m.is_veg as any) === 'true');
  if (dietMode === 'non-veg') displayingItems = displayingItems.filter(m => m.is_veg === false || (m.is_veg as any) === 'false' || m.is_veg === undefined);

  const [searchResults, setSearchResults] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (query) {
      const searchMenu = async () => {
        const allMenu = await DB.getMenu();
        let results = allMenu.filter(m => m.name.toLowerCase().includes(query.toLowerCase()));
        if (dietMode === 'veg') results = results.filter(m => m.is_veg === true || (m.is_veg as any) === 'true');
        if (dietMode === 'non-veg') results = results.filter(m => m.is_veg === false || (m.is_veg as any) === 'false' || m.is_veg === undefined);
        setSearchResults(results);
      };
      searchMenu();
    }
  }, [query, dietMode]);

  const getGreeting = () => {
    const hour = currentHour;
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    if (hour < 21) return "Good Evening";
    return "Good Night";
  };

  return (
    <div className="main-content flex-grow flex flex-col items-center animate-fade-in" style={{ padding: '2rem 1rem' }}>
      
      {!query && (
        <div style={{ width: '100%', maxWidth: '1000px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              {getGreeting()}, <span style={{ color: 'var(--primary)' }}>{user?.name.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>What are we having {activeCategory === 'breakfast' ? 'for breakfast' : 'for lunch'} today?</p>
          </div>
          
          <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: 'var(--radius-full)', padding: '0.4rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--surface-border)' }}>
            <button 
              onClick={() => setDietMode(dietMode === 'veg' ? 'all' : 'veg')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem', background: dietMode === 'veg' ? '#e8f5e9' : 'transparent', color: dietMode === 'veg' ? 'var(--success)' : 'var(--text-muted)', transition: 'all 0.2s' }}
            >
              🥗 Pure Veg
            </button>
            <button 
              onClick={() => setDietMode(dietMode === 'non-veg' ? 'all' : 'non-veg')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem', background: dietMode === 'non-veg' ? '#ffebee' : 'transparent', color: dietMode === 'non-veg' ? 'var(--danger)' : 'var(--text-muted)', transition: 'all 0.2s' }}
            >
              🍗 Non-Veg
            </button>
            <div style={{ width: '2px', background: 'var(--surface-border)', margin: '0 0.5rem' }}></div>
            <button 
              onClick={() => handleViewToggle('list')}
              style={{ padding: '0.6rem', background: viewMode === 'list' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'list' ? 'var(--primary)' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', transition: 'all 0.2s' }}
              title="List View"
            >
              <List size={20} />
            </button>
             <button 
              onClick={() => handleViewToggle('grid')}
              style={{ padding: '0.6rem', background: viewMode === 'grid' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'grid' ? 'var(--primary)' : 'var(--text-muted)', border: 'none', borderRadius: 'var(--radius-full)', cursor: 'pointer', transition: 'all 0.2s' }}
              title="Grid View"
            >
              <LayoutGrid size={20} />
            </button>
          </div>
        </div>
      )}

      {query ? (
        <section className="menu-section">
          <h2 className="section-title">Search Results for "{query}"</h2>
          {searchResults.length > 0 ? (
            <div className={`food-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
              {searchResults.map(item => (
                <FoodCard key={item.id} item={item} viewMode={viewMode} />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No items found matching your search.</p>
          )}
        </section>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', background: 'rgba(241, 245, 249, 0.7)', backdropFilter: 'blur(8px)', padding: '0.5rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', width: 'fit-content', border: '1px solid var(--surface-border)' }}>
            <button onClick={() => setActiveCategory('breakfast')} style={{ padding: '0.8rem 2rem', borderRadius: 'var(--radius-full)', border: 'none', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', background: activeCategory === 'breakfast' ? 'var(--primary-light)' : 'transparent', color: activeCategory === 'breakfast' ? 'var(--primary)' : 'var(--text-muted)' }}>
              Breakfast
            </button>
            <button onClick={() => setActiveCategory('lunch')} style={{ padding: '0.8rem 2rem', borderRadius: 'var(--radius-full)', border: 'none', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', background: activeCategory === 'lunch' ? 'var(--primary-light)' : 'transparent', color: activeCategory === 'lunch' ? 'var(--primary)' : 'var(--text-muted)' }}>
              Lunch
            </button>
          </div>

          <div className="day-selector">
            {DAYS.map(day => (
              <button 
                key={day} 
                className={`day-btn ${activeDay === day ? 'active' : ''}`}
                onClick={() => setActiveDay(day)}
              >
                {day.charAt(0).toUpperCase() + day.slice(1)}
              </button>
            ))}
          </div>

          {displayingItems.length > 0 && (
            <section className="menu-section">
              <h2 className="section-title">
                <div>
                  {activeCategory === 'breakfast' ? (
                    <Coffee className="title-icon" style={{ color: 'var(--primary)' }} />
                  ) : (
                    <Utensils className="title-icon" style={{ color: 'var(--primary)' }} />
                  )}
                </div>
                {activeCategory === 'breakfast' ? 'Breakfast' : 'Lunch'} Menu
              </h2>
              <div className={`food-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                {displayingItems.map(item => (
                  <FoodCard key={item.id} item={item} viewMode={viewMode} />
                ))}
              </div>
            </section>
          )}

          {menuItems.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', marginTop: '2rem', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--surface-border)' }}>
              <Calendar size={64} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: '1.5rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>No menu for {activeDay}.</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Check back later or explore another day!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
