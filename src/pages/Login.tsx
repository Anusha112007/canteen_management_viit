import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Phone, KeyRound, Mail, Lock, User as UserIcon, ShieldCheck } from 'lucide-react';
import { DB } from '../services/db';
import { auth } from '../services/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

type LoginMode = 'user' | 'admin';
type LoginMethod = 'otp' | 'password';
type LoginStep = 'input' | 'verify';
type RecoveryStep = 'none' | 'email' | 'otp' | 'reset';

export const Login: React.FC = () => {
  // Global View States
  const [mode, setMode] = useState<LoginMode>('user');
  const [method, setMethod] = useState<LoginMethod>('otp');
  const [step, setStep] = useState<LoginStep>('input');
  const [recoveryStep, setRecoveryStep] = useState<RecoveryStep>('none');
  const [isLoginOnly, setIsLoginOnly] = useState(true);

  // Field States
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState(''); // phone or email
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Firebase States
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { setUserSession, user } = useAuth();

  useEffect(() => {
    // Initialize Invisible Recaptcha
    const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => { console.log('reCAPTCHA verified'); }
    });
    setRecaptchaVerifier(verifier);
    return () => verifier.clear();
  }, []);

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/menu'} replace />;
  }

  // ════════════════════════════════════════
  //  VALIDATION HELPERS
  // ════════════════════════════════════════
  const isMail = (val: string) => val.includes('@');
  const isValidPhone = (val: string) => /^[6-9]\d{9}$/.test(val);

  // ════════════════════════════════════════
  //  AUTH LOGIC
  // ════════════════════════════════════════
  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccessMsg('');

    if (method === 'otp') {
      const mailMode = isMail(identifier);
      const u = mailMode ? await DB.getUserByEmail(identifier) : await DB.getUserByPhone(identifier);
      
      if (isLoginOnly && !u) {
        setError("No account found. Please sign up first!");
        return;
      }

      setIsLoading(true);
      try {
        if (mailMode) {
          // Email OTP (Fallback to server-side for now or Firebase Email Link)
          const res = await fetch(`${API_URL}/send-email-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: identifier, type: 'login' })
          });
          if (res.ok) {
            setStep('verify');
            setSuccessMsg("Verification code sent to your email!");
          } else setError("Email delivery failed. Check your connection.");
        } else {
          // Phone OTP (Firebase)
          if (!isValidPhone(identifier)) { setError("Enter a valid 10-digit Indian phone number."); setIsLoading(false); return; }
          if (!recaptchaVerifier) { setError("Security check (reCAPTCHA) initialization failed."); setIsLoading(false); return; }
          
          const phoneNumber = `+91${identifier}`;
          const result = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
          setConfirmationResult(result);
          setStep('verify');
          setSuccessMsg("Real OTP sent to your phone! (+91)");
        }
      } catch (err: any) {
        console.error("Auth Error:", err);
        setError(err.message || "Failed to send verification code. Try again.");
      }
      setIsLoading(false);
    } else {
      // Password Login/Signup
      if (mode === 'admin') {
        const users = await DB.getUsers();
        const admin = users.find(u => (u.email === identifier || u.phone === identifier) && u.role === 'admin');
        if (admin && (admin.password === password || (!admin.password && password === 'admin'))) {
          setUserSession(admin);
        } else setError("Invalid Admin credentials.");
      } else {
        if (!isLoginOnly) {
          if (!name) { setError("Name required."); return; }
          try {
            const newUser = await DB.registerUser({ name, email: identifier, phone: identifier, password });
            setUserSession(newUser);
          } catch (err: any) { setError(err.message); }
        } else {
          const users = await DB.getUsers();
          const u = users.find(u => (u.email === identifier || u.phone === identifier) && u.role === 'user');
          if (u && u.password === password) setUserSession(u);
          else setError("Incorrect identifier or password.");
        }
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setIsLoading(true);
    try {
      if (confirmationResult && !isMail(identifier)) {
        // Firebase Phone Verify
        await confirmationResult.confirm(otp);
        const u = await DB.getUserByPhone(identifier);
        if (u) setUserSession(u);
        else {
          // If this is a new phone number but we forced "isLoginOnly", redirect to signup?
          // For now, assume users are pre-registered or handle auto-registration if needed.
          setError("Phone verified, but no user profile found. Please register first.");
        }
      } else {
        // Server Email/Fallback Verify
        const res = await fetch(`${API_URL}/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, otp })
        });
        if (res.ok) {
          if (recoveryStep === 'otp') setRecoveryStep('reset');
          else {
            const u = isMail(identifier) ? await DB.getUserByEmail(identifier) : await DB.getUserByPhone(identifier);
            if (u) setUserSession(u);
          }
        } else setError("Invalid verification code.");
      }
    } catch (err: any) {
      setError(err.message || "Verification failed. Please try again.");
    }
    setIsLoading(false);
  };

  // Recovery Flow
  const handleRecoveryStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); 
    const u = (await DB.getUserByEmail(identifier)) || (await DB.getUserByPhone(identifier));
    if (!u) { setError("No account found with this identifier."); return; }
    
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/send-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: u.email, type: 'recovery' })
      });
      if (res.ok) { setRecoveryStep('otp'); setSuccessMsg(`Recovery code sent to your email!`); }
      else setError("Delivery failed. Check server console.");
    } catch (err) { setError("Server disconnected."); }
    setIsLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) { setError("Password too short."); return; }
    const u = await DB.getUserByEmail(identifier) || await DB.getUserByPhone(identifier);
    if (u) {
      await DB.updateUserPassword(u.email, newPassword);
      setSuccessMsg("Updated! Relogin with your new password.");
      setRecoveryStep('none');
    }
  };

  // ════════════════════════════════════════
  //  RENDER
  // ════════════════════════════════════════
  return (
    <div className="login-container">
      {/* Firebase Invisible Recaptcha Holder */}
      <div id="recaptcha-container"></div>

      <div className="login-card-aesthetic">
        
        {/* Tier 1: Portal Mode (User vs Admin) */}
        {recoveryStep === 'none' && step === 'input' && (
          <div className="portal-selector">
            <button onClick={() => setMode('user')} className={mode === 'user' ? 'active' : ''}>User Portal</button>
            <button onClick={() => setMode('admin')} className={mode === 'admin' ? 'active' : ''}>Admin Portal</button>
          </div>
        )}

        <div className="login-brand-area">
          <div className="brand-logo-hex"><ShieldCheck size={32} color="white" /></div>
          <h2>{recoveryStep !== 'none' ? 'Account Recovery' : (mode === 'admin' ? 'Admin Secure Entrance' : (isLoginOnly ? 'Student Login' : 'Join the Canteen'))}</h2>
          <p>{recoveryStep !== 'none' ? 'Secure identity verification' : 'Premium Smart Canteen Experience'}</p>
        </div>

        {/* Tier 2: Login Method (OTP vs Password) */}
        {recoveryStep === 'none' && step === 'input' && (
          <div className="method-switcher">
            <button onClick={() => setMethod('otp')} className={method === 'otp' ? 'active' : ''}>OTP Login</button>
            <button onClick={() => setMethod('password')} className={method === 'password' ? 'active' : ''}>Password Login</button>
          </div>
        )}

        {/* Messages */}
        {error && <div className="toast error">⚠️ {error}</div>}
        {successMsg && <div className="toast success">✅ {successMsg}</div>}

        <div className="form-content">
          {recoveryStep === 'none' ? (
            step === 'input' ? (
              <form onSubmit={handleInitialSubmit}>
                {!isLoginOnly && method === 'password' && (
                  <div className="field-lux"><UserIcon size={18} /><input type="text" placeholder="Full Name" value={name} onChange={mx => setName(mx.target.value)} required /></div>
                )}
                
                <div className="field-lux">
                   {method === 'otp' ? <Phone size={18} /> : <Mail size={18} />}
                   {method === 'otp' && !isMail(identifier) && (
                      <span style={{ color: 'var(--text-main)', fontWeight: 800, paddingRight: '0.4rem', borderRight: '1px solid var(--surface-border)', marginRight: '0.5rem' }}>+91</span>
                   )}
                   <input 
                     type="text" 
                     placeholder={method === 'otp' ? "Mobile number" : "Email or Phone"} 
                     value={identifier} 
                     onChange={mx => setIdentifier(mx.target.value)} 
                     maxLength={method === 'otp' && !isMail(identifier) ? 10 : 50}
                     required 
                   />
                </div>

                {method === 'password' && (
                  <>
                    <div className="field-lux"><Lock size={18} /><input type="password" placeholder="Password" value={password} onChange={mx => setPassword(mx.target.value)} required /></div>
                    <div style={{ textAlign: 'right', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                      <button type="button" onClick={() => setRecoveryStep('email')} className="link-btn">Forgot Password?</button>
                    </div>
                  </>
                )}

                <button type="submit" disabled={isLoading} className="btn-glow">
                  {isLoading ? 'Sending...' : (isLoginOnly ? 'PROCEED' : 'REGISTER')}
                </button>

                {mode === 'user' && (
                  <div className="toggle-auth-link">
                    {isLoginOnly ? "New student?" : "Member already?"} <button type="button" onClick={() => setIsLoginOnly(!isLoginOnly)}>{isLoginOnly ? 'Create Account' : 'Log In'}</button>
                  </div>
                )}
              </form>
            ) : (
                 <form onSubmit={handleVerifyOtp} className="fade-in">
                    <div className="field-lux"><KeyRound size={18} /><input type="text" placeholder="6-digit code" value={otp} onChange={mx => setOtp(mx.target.value.replace(/\D/g,'').slice(0,6))} style={{ letterSpacing: '0.4em', textAlign: 'center' }} required /></div>
                    <button type="submit" className="btn-glow">VERIFY & ENTER</button>
                    <button type="button" onClick={() => { setStep('input'); setIdentifier(''); }} className="link-btn w-full mt-4">Change info</button>
                 </form>
            )
          ) : (
            <div className="recovery-form">
               {recoveryStep === 'email' && (
                  <form onSubmit={handleRecoveryStart}>
                     <div className="field-lux"><Mail size={18} /><input type="text" placeholder="Account identifier" value={identifier} onChange={mx => setIdentifier(mx.target.value)} required /></div>
                     <button type="submit" className="btn-glow">Send Recovery Code</button>
                  </form>
               )}
               {recoveryStep === 'otp' && (
                  <form onSubmit={handleVerifyOtp}>
                     <div className="field-lux"><KeyRound size={18} /><input type="text" placeholder="6-digit code" value={otp} onChange={mx => setOtp(mx.target.value.replace(/\D/g,'').slice(0,6))} style={{ letterSpacing: '0.4em', textAlign: 'center' }} required /></div>
                     <button type="submit" className="btn-glow">Verify</button>
                  </form>
               )}
               {recoveryStep === 'reset' && (
                  <form onSubmit={handleResetPassword}>
                     <div className="field-lux"><Lock size={18} /><input type="password" placeholder="New Password" value={newPassword} onChange={mx => setNewPassword(mx.target.value)} required /></div>
                     <button type="submit" className="btn-glow">Reset Password</button>
                  </form>
               )}
               <button type="button" onClick={() => setRecoveryStep('none')} className="link-btn w-full mt-4">Cancel Recovery</button>
            </div>
          )}
        </div>

      </div>

      <style>{`
        #recaptcha-container { position: fixed; bottom: 0; right: 0; z-index: 1000; }
        .login-card-aesthetic {
          background: var(--surface);
          backdrop-filter: blur(28px);
          padding: 2.5rem;
          border-radius: var(--radius-lg);
          border: 1px solid var(--surface-border);
          width: 100%; max-width: 440px;
          box-shadow: 0 30px 60px rgba(0,0,0,0.12);
        }
        .portal-selector, .method-switcher {
          display: flex; gap: 0.25rem; background: var(--bg-main);
          padding: 0.25rem; border-radius: var(--radius-md);
          border: 1px solid var(--surface-border); margin-bottom: 2rem;
        }
        .portal-selector button, .method-switcher button {
          flex: 1; padding: 0.6rem; border: none; border-radius: var(--radius-sm);
          font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: all 0.2s;
          background: transparent; color: var(--text-muted);
        }
        .portal-selector button.active, .method-switcher button.active {
          background: var(--surface); color: var(--primary); box-shadow: var(--shadow-sm);
        }

        .login-brand-area { text-align: center; margin-bottom: 2.5rem; }
        .brand-logo-hex { width: 60px; height: 60px; margin: 0 auto 1.2rem; background: linear-gradient(135deg, var(--primary), var(--secondary)); border-radius: 18px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 20px rgba(249, 115, 22, 0.2); }
        .login-brand-area h2 { font-size: 1.6rem; margin-bottom: 0.4rem; font-weight: 800; color: var(--text-main); }
        .login-brand-area p { font-size: 0.9rem; color: var(--text-muted); }

        .field-lux { display: flex; align-items: center; gap: 0.5rem; background: var(--bg-main); padding: 1rem 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--surface-border); margin-bottom: 1.25rem; transition: all 0.2s; }
        .field-lux:focus-within { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1); }
        .field-lux input { background: transparent; border: none; outline: none; width: 100%; color: var(--text-main); font-size: 1rem; font-weight: 600; }
        .field-lux svg { color: var(--text-muted); min-width: 20px; margin-right: 0.4rem; }

        .btn-glow { width: 100%; padding: 1.1rem; border: none; border-radius: var(--radius-md); background: linear-gradient(to right, var(--primary), var(--secondary)); color: white; font-weight: 800; cursor: pointer; transition: all 0.2s; }
        .btn-glow:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(249, 115, 22, 0.3); }
        .btn-glow:disabled { opacity: 0.6; cursor: not-allowed; }

        .link-btn { background: none; border: none; color: var(--primary); font-weight: 800; font-size: 0.85rem; cursor: pointer; text-decoration: underline; }
        .toggle-auth-link { text-align: center; margin-top: 2rem; font-size: 0.9rem; color: var(--text-muted); }
        .toggle-auth-link button { background: none; border: none; color: var(--primary); font-weight: 800; cursor: pointer; text-decoration: underline; margin-left: 0.4rem; }

        .toast { padding: 0.8rem 1.2rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; font-weight: 600; text-align: center; border: 1px solid transparent; }
        .toast.error { background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: rgba(239, 68, 68, 0.2); }
        .toast.success { background: rgba(34, 197, 94, 0.1); color: #22c55e; border-color: rgba(34, 197, 94, 0.2); }
        .fade-in { animation: fadeIn 0.4s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .w-full { width: 100%; } .mt-4 { margin-top: 1rem; }
      `}</style>
    </div>
  );
};
