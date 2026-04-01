import React, { useEffect, useState } from 'react';
import { DB } from '../../services/db';
import { MenuItem } from '../../types';
import { UtensilsCrossed, Plus, Trash2, Edit2, LayoutGrid, List } from 'lucide-react';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

export const ManageMenu: React.FC = () => {
  const dayIndex = new Date().getDay();
  const [activeDay, setActiveDay] = useState<typeof DAYS[number]>(
    dayIndex >= 1 && dayIndex <= 6 ? DAYS[dayIndex - 1] : 'monday'
  );
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('adminMenuView') as 'grid' | 'list') || 'list';
  });

  const handleViewToggle = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('adminMenuView', mode);
  };
  
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<MenuItem>>({
    name: '', price: 0, description: '', category: 'breakfast', day: 'monday', image_url: '', is_available: true, is_veg: true, preparation_time: 10
  });

  const loadMenu = async () => {
    const data = await DB.getMenu();
    setMenu(data);
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 2 * 1024 * 1024) {
        alert("Image is quite large and will be compressed to save space.");
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          const MAX_SIZE = 500;
          if (width > MAX_SIZE) { height = Math.round(height * MAX_SIZE / width); width = MAX_SIZE; }
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          setFormData(prev => ({ ...prev, image_url: canvas.toDataURL('image/jpeg', 0.8) }));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => { loadMenu(); }, []);

  const handleToggleAvailable = async (id: string, is_available: boolean) => {
    await DB.updateMenuItem(id, { is_available: !is_available });
    loadMenu();
  };

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure you want to delete this menu item?")) {
      await DB.deleteMenuItem(id);
      loadMenu();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(formData.name && formData.price) {
      const payload = { ...formData };
      if(!payload.image_url) payload.image_url = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d';
      if(!payload.preparation_time) payload.preparation_time = 10;
      
      try {
        if (editId) {
          await DB.updateMenuItem(editId, payload);
          setEditId(null);
        } else {
          await DB.addMenuItem(payload as Omit<MenuItem, 'id'>);
        }
        setIsFormOpen(false);
        await loadMenu();
        setFormData({name: '', price: 0, description: '', category: 'breakfast', day: activeDay, image_url: '', is_available: true, is_veg: true, preparation_time: 10});
      } catch (err) {
        console.error(err);
        alert("Failed to save menu. The image might be too large for storage, please try a smaller image.");
      }
    } else {
        alert("Please ensure the name and price are valid.");
    }
  };

  return (
    <div className="main-content animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2rem 0' }}>
        <h1 className="section-title" style={{ margin: 0, border: 'none' }}>
          <UtensilsCrossed className="title-icon" style={{ color: 'var(--primary)', background: 'var(--primary-light)', padding: '10px', borderRadius: '12px' }} /> Manage Daily Menus
        </h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', background: 'white', borderRadius: 'var(--radius-full)', padding: '0.4rem', boxShadow: 'var(--shadow-soft)' }}>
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
          <button className="btn-primary" onClick={() => { setIsFormOpen(!isFormOpen); setEditId(null); setFormData({name: '', price: 0, description: '', category: 'breakfast', day: activeDay, image_url: '', is_available: true, is_veg: true, preparation_time: 10}); }} style={{ maxWidth: '200px' }}>
            <Plus size={20} /> Add New Item
          </button>
        </div>
      </div>

      <div className="day-selector" style={{ marginBottom: '2rem' }}>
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

      {isFormOpen && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '3rem' }}>
          
          {/* Section 1: Core Identification Box */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontWeight: 800, fontSize: '1.25rem', color: 'var(--secondary)', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1rem' }}>
              1. Identifiers & Description
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div className="input-group">
                <label>Food Item Title</label>
                <div className="input-with-icon">
                  <input required type="text" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Signature Masala Dosa" />
                </div>
              </div>
              <div className="input-group">
                <label>Short Description (Optional)</label>
                <div className="input-with-icon">
                  <input type="text" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Brief description of the dish..." />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Structure & Filtering Box */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontWeight: 800, fontSize: '1.25rem', color: 'var(--secondary)', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1rem' }}>
              2. App Filtering & Display
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="input-group">
                <label>Day of Week</label>
                <select style={{ width: '100%', padding: '1rem', background: 'white', border: '2px solid var(--surface-border)', fontSize: '1.1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600, outline: 'none' }} value={formData.day} onChange={e => setFormData({...formData, day: e.target.value as any})}>
                  <option value="monday">Monday</option><option value="tuesday">Tuesday</option><option value="wednesday">Wednesday</option>
                  <option value="thursday">Thursday</option><option value="friday">Friday</option><option value="saturday">Saturday</option>
                </select>
              </div>
              <div className="input-group">
                <label>Meal Time</label>
                <select style={{ width: '100%', padding: '1rem', background: 'white', border: '2px solid var(--surface-border)', fontSize: '1.1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600, outline: 'none' }} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})}>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                </select>
              </div>
              <div className="input-group">
                <label>Dietary Tag</label>
                <select style={{ width: '100%', padding: '1rem', background: 'white', border: '2px solid var(--surface-border)', fontSize: '1.1rem', borderRadius: 'var(--radius-sm)', fontWeight: 600, outline: 'none' }} value={formData.is_veg ? 'true' : 'false'} onChange={e => setFormData({...formData, is_veg: e.target.value === 'true'})}>
                  <option value="true">Pure Vegetarian 🌱</option>
                  <option value="false">Non-Vegetarian 🍗</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Media Box */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontWeight: 800, fontSize: '1.25rem', color: 'var(--secondary)', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1rem' }}>
              3. Commercial Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="input-group">
                <label>Consumer Price (₹)</label>
                <div className="input-with-icon">
                  <input required type="number" style={{ paddingLeft: '1rem', fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }} value={formData.price || ''} onChange={e => setFormData({...formData, price: Number(e.target.value)})} placeholder="60" />
                </div>
              </div>
              <div className="input-group">
                <label>Prep Time (Minutes)</label>
                <div className="input-with-icon">
                  <input required type="number" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }} value={formData.preparation_time || ''} onChange={e => setFormData({...formData, preparation_time: Number(e.target.value)})} placeholder="10" />
                </div>
              </div>
              <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                <label>Upload High-Res Media Thumbnail</label>
                <div className="input-with-icon" style={{ position: 'relative' }}>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ padding: '0.8rem', background: 'var(--bg-main)', border: '2px dashed var(--surface-border)', borderRadius: 'var(--radius-sm)', width: '100%', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-main)' }} />
                  {formData.image_url && formData.image_url.startsWith('data:') && (
                    <span style={{ position: 'absolute', right: '1.5rem', color: 'var(--success)', fontWeight: 700, pointerEvents: 'none' }}>✓ Image Attached Successfully</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
             <button type="button" onClick={() => setIsFormOpen(false)} style={{ padding: '1rem 2.5rem', background: 'white', color: 'var(--text-muted)', border: '2px solid var(--surface-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, fontSize: '1.1rem' }}>
               Cancel
             </button>
             <button type="submit" className="btn-primary" style={{ padding: '1rem 3.5rem', fontSize: '1.1rem', boxShadow: 'var(--shadow-hover)' }}>
               {editId ? 'UPDATE LIVE MENU' : 'PUBLISH TO MENU'}
             </button>
          </div>
        </form>
      )}

      <div className={`admin-orders-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
        {menu.filter(item => item.day === activeDay).map(item => (
          <div key={item.id} className={`order-ticket ${viewMode === 'list' ? 'list-mode' : ''}`} style={{ opacity: item.is_available ? 1 : 0.6 }}>
            <div className="order-ticket-header" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img src={item.image_url} alt={item.name} style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', objectFit: 'cover', boxShadow: 'var(--shadow-sm)' }} />
                <div>
                  <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--secondary)' }}>{item.name}</h3>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                    <div className="diet-icon-box" style={{ color: item.is_veg ? 'var(--success)' : 'var(--danger)', width: '10px', height: '10px' }}><div className="diet-icon-dot" style={{ width: '6px', height: '6px' }}></div></div>
                    {item.is_veg ? 'Pure Veg' : 'Non-Veg'} • {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="order-ticket-items">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                 <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Listing Price</span>
                 <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.2rem' }}>₹{item.price}</span>
               </div>
            </div>

            <div className="order-ticket-footer" style={{ borderTop: 'none', paddingTop: 0, flexDirection: 'column', gap: '1rem' }}>
               <button 
                  onClick={() => handleToggleAvailable(item.id, item.is_available)}
                  style={{ width: '100%', background: item.is_available ? 'white' : '#ffebee', color: item.is_available ? 'var(--success)' : 'var(--danger)', border: `2px solid ${item.is_available ? 'var(--success)' : 'var(--danger)'}`, padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
                >
                  {item.is_available ? '🟢 Live & In-Stock' : '🔴 Sold Out (Hidden)'}
                </button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', width: '100%' }}>
                  <button onClick={() => { setEditId(item.id); setFormData(item); setIsFormOpen(true); window.scrollTo({top: 0, behavior: 'smooth'}); }} style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: 'none', padding: '0.6rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }}>
                    <Edit2 size={16} /> Edit
                  </button>
                  <button onClick={() => handleDelete(item.id)} style={{ background: '#fef2f2', color: 'var(--danger)', border: 'none', padding: '0.6rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }}>
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
            </div>
          </div>
        ))}
        {menu.filter(item => item.day === activeDay).length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'white', borderRadius: 'var(--radius-md)', border: '1px dashed var(--surface-border)' }}>
            No robust menu loaded for this day. Click 'Add New Item' to begin.
          </div>
        )}
      </div>
    </div>
  );
};
