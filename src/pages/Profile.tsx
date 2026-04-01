import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Save, ArrowLeft, Mail, Phone, Lock, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    password: user?.password || '',
    profile_picture: user?.profile_picture || ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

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
          
          // Make it a square for profiles
          const size = Math.min(width, height);
          const startX = (width - size) / 2;
          const startY = (height - size) / 2;
          
          const MAX_SIZE = 300; // Small size for profiles
          canvas.width = MAX_SIZE;
          canvas.height = MAX_SIZE;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, startX, startY, size, size, 0, 0, MAX_SIZE, MAX_SIZE);
          
          setFormData(prev => ({ ...prev, profile_picture: canvas.toDataURL('image/jpeg', 0.8) }));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    setTimeout(() => {
      updateProfile(formData);
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  if (!user) return null;

  return (
    <div className="main-content flex-grow flex flex-col items-center animate-fade-in" style={{ padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: '600px', display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
        <button 
          onClick={() => navigate(-1)} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}
        >
          <ArrowLeft size={20} /> Back
        </button>
      </div>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2.5rem', borderRadius: 'var(--radius-xl)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>Profile Settings</h2>
          <p style={{ color: 'var(--text-muted)' }}>Update your personal details and avatar</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Avatar Upload Sector */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1rem' }}>
            <div 
              style={{
                width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--bg-main)',
                display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
                border: '4px solid var(--surface-bg)', boxShadow: 'var(--shadow-soft)', position: 'relative', cursor: 'pointer'
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              {formData.profile_picture ? (
                <img src={formData.profile_picture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ 
                  width: '100%', height: '100%', 
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
                  color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center',
                  fontSize: '3rem', fontWeight: 900
                }}>
                  {formData.name?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              
              <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '30%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Camera size={20} color="white" />
              </div>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
            <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tap to change photo</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Full Name</label>
              <div className="input-with-icon">
                <UserIcon size={20} className="input-icon" />
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Phone Number</label>
              <div className="input-with-icon">
                <Phone size={20} className="input-icon" />
                <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="10 Digits" />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Email Address</label>
              <div className="input-with-icon">
                <Mail size={20} className="input-icon" />
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Password</label>
              <div className="input-with-icon">
                <Lock size={20} className="input-icon" />
                <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="********" />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={isSaving}
            style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', padding: '1rem', justifyContent: 'center', fontSize: '1.1rem', background: saveSuccess ? 'var(--success)' : 'var(--primary)' }}
          >
            {isSaving ? 'Saving Changes...' : saveSuccess ? 'Profile Updated!' : <><Save size={20} /> Save Changes</>}
          </button>
        </form>

      </div>
    </div>
  );
};
