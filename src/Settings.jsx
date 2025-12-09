import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { Bell, Lock, Globe, Palette, LogOut, Copy, Check, Eye, EyeOff, Save } from 'lucide-react';
import { getAuth, signOut, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

export default function Settings({ user }) {
  const auth = getAuth();
  
  if (!user) {
    return (
      <div style={{padding: '24px', textAlign: 'center', color: '#999'}}>
        <p>Loading user data...</p>
      </div>
    );
  }

  const [activeSection, setActiveSection] = useState('account');
  const [displayName, setDisplayName] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    newReviews: true,
    weeklyReport: true,
    lowRatings: true
  });
  const [theme, setTheme] = useState('light');
  const [isEditing, setIsEditing] = useState(false);

  // Refs to maintain focus
  const displayNameRef = useRef(null);
  const currentPasswordRef = useRef(null);
  const newPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  // Initialize displayName from user on mount
  useEffect(() => {
    if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user]);

  // Auto-focus on display name when editing
  useEffect(() => {
    if (isEditing && displayNameRef.current) {
      displayNameRef.current.focus();
    }
  }, [isEditing]);

  const apiKey = `rr_${user?.uid?.substring(0, 20)}...`;

  const handleSaveName = async () => {
    try {
      await updateProfile(user, { displayName });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    setPasswordLoading(true);

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All fields are required');
      setPasswordLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      setPasswordLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      setPasswordLoading(false);
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from current password');
      setPasswordLoading(false);
      return;
    }

    try {
      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (error) {
      if (error.code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect');
      } else if (error.code === 'auth/weak-password') {
        setPasswordError('Password is too weak. Use at least 6 characters');
      } else {
        setPasswordError('Error updating password. Please try again.');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      await signOut(auth);
    }
  };

  const handleCopyApiKey = useCallback(() => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [apiKey]);

  // Memoized callbacks
  const handleCurrentPasswordChange = useCallback((value) => setCurrentPassword(value), []);
  const handleNewPasswordChange = useCallback((value) => setNewPassword(value), []);
  const handleConfirmPasswordChange = useCallback((value) => setConfirmPassword(value), []);
  const handleShowCurrentPassword = useCallback((value) => setShowCurrentPassword(value), []);
  const handleShowNewPassword = useCallback((value) => setShowNewPassword(value), []);
  const handleShowConfirmPassword = useCallback((value) => setShowConfirmPassword(value), []);

  const SettingCard = ({ icon: Icon, title, description, children, bgColor = '#f9fafb' }) => (
    <div style={{background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
      <div style={{display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px'}}>
        <div style={{background: bgColor, padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icon size={24} style={{color: '#667eea'}} />
        </div>
        <div style={{flex: 1}}>
          <h3 style={{fontSize: '16px', fontWeight: 'bold', color: '#1f2937', marginBottom: '4px'}}>{title}</h3>
          <p style={{fontSize: '14px', color: '#999'}}>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6'}}>
      <span style={{fontSize: '14px', color: '#666'}}>{label}</span>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: '50px',
          height: '26px',
          background: checked ? '#10b981' : '#e5e7eb',
          border: 'none',
          borderRadius: '13px',
          cursor: 'pointer',
          transition: 'all 0.2s',
          position: 'relative'
        }}
      >
        <div style={{
          width: '22px',
          height: '22px',
          background: 'white',
          borderRadius: '50%',
          position: 'absolute',
          top: '2px',
          left: checked ? '26px' : '2px',
          transition: 'left 0.2s'
        }}></div>
      </button>
    </div>
  );

  const PasswordInput = memo(({ label, value, onChange, show, setShow, placeholder, inputRef }) => (
    <div>
      <label style={{fontSize: '13px', fontWeight: '600', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px'}}>{label}</label>
      <div style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', border: '2px solid #e5e7eb', borderRadius: '8px', background: 'white'}}>
        <input 
          ref={inputRef}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          style={{flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#000000', background: 'transparent', WebkitUserSelect: 'text', userSelect: 'text'}}
        />
        <button 
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShow(!show);
          }}
          style={{background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px'}}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  ));

  PasswordInput.displayName = 'PasswordInput';

  const navItems = [
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'password', label: 'Change Password', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'api', label: 'API & Integration', icon: Globe },
    { id: 'logout', label: 'Sign Out', icon: LogOut }
  ];

  return (
    <div style={{animation: 'fadeIn 0.5s ease-in', display: 'flex', gap: '24px', minHeight: '100vh', padding: '24px', backgroundColor: '#f9fafb'}}>
      {/* Sidebar Navigation */}
      <div style={{width: '250px', background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e5e7eb', height: 'fit-content', position: 'sticky', top: '100px'}}>
        <h2 style={{fontSize: '14px', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px'}}>Settings Menu</h2>
        <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => item.id === 'logout' ? handleLogout() : setActiveSection(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                border: 'none',
                borderRadius: '8px',
                background: activeSection === item.id ? '#f0f4ff' : 'transparent',
                color: activeSection === item.id ? '#667eea' : '#666',
                cursor: 'pointer',
                fontWeight: activeSection === item.id ? '600' : '500',
                fontSize: '14px',
                transition: 'all 0.2s',
                borderLeft: activeSection === item.id ? '4px solid #667eea' : '4px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (activeSection !== item.id) {
                  e.currentTarget.style.background = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (activeSection !== item.id) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{flex: 1, maxWidth: '650px', backgroundColor: '#f9fafb'}}>
        {/* Header */}
        <div style={{marginBottom: '32px'}}>
          <h1 style={{fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px'}}>⚙️ Settings</h1>
          <p style={{color: '#999', fontSize: '16px'}}>Manage your account and preferences</p>
        </div>

        {/* Success Messages */}
        {saved && (
          <div style={{background: '#f0fdf4', border: '2px solid #10b981', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px'}}>
            <Check size={18} />
            <span>✅ Changes saved successfully!</span>
          </div>
        )}

        {passwordSuccess && (
          <div style={{background: '#f0fdf4', border: '2px solid #10b981', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px'}}>
            <Check size={18} />
            <span>✅ Password changed successfully!</span>
          </div>
        )}

        <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
          
          {/* Account Section */}
          {activeSection === 'account' && (
            <SettingCard 
              icon={Lock}
              title="Account Settings"
              description="Manage your account information and security"
              bgColor="#dbeafe"
            >
              <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                {/* Email */}
                <div>
                  <label style={{fontSize: '13px', fontWeight: '600', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px'}}>Email Address</label>
                  <div style={{padding: '12px 16px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', color: '#666', fontSize: '14px'}}>{user?.email}</div>
                </div>

                {/* Display Name */}
                <div>
                  <label style={{fontSize: '13px', fontWeight: '600', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px'}}>Display Name</label>
                  <div style={{display: 'flex', gap: '8px'}}>
                    <input 
                      ref={displayNameRef}
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your display name"
                      autoComplete="off"
                      readOnly={!isEditing}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '14px',
                        color: isEditing ? '#000000' : '#999',
                        backgroundColor: isEditing ? 'white' : '#f9fafb',
                        outline: 'none',
                        cursor: isEditing ? 'text' : 'not-allowed',
                        WebkitUserSelect: 'text',
                        userSelect: 'text',
                        opacity: 1
                      }}
                    />
                    {isEditing ? (
                      <button 
                        type="button"
                        onClick={handleSaveName}
                        style={{padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px'}}
                      >
                        <Save size={16} /> Save
                      </button>
                    ) : (
                      <button 
                        type="button"
                        onClick={() => setIsEditing(true)}
                        style={{padding: '10px 16px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500'}}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </SettingCard>
          )}

          {/* Change Password Section */}
          {activeSection === 'password' && (
            <SettingCard 
              icon={Lock}
              title="Change Password"
              description="Update your password to keep your account secure"
              bgColor="#fecaca"
            >
              {passwordError && (
                <div style={{background: '#fee2e2', border: '2px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px'}}>
                  ⚠️ {passwordError}
                </div>
              )}
              <form onSubmit={handleChangePassword} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                <PasswordInput 
                  label="Current Password"
                  value={currentPassword}
                  onChange={handleCurrentPasswordChange}
                  show={showCurrentPassword}
                  setShow={handleShowCurrentPassword}
                  placeholder="Enter your current password"
                  inputRef={currentPasswordRef}
                />
                <PasswordInput 
                  label="New Password"
                  value={newPassword}
                  onChange={handleNewPasswordChange}
                  show={showNewPassword}
                  setShow={handleShowNewPassword}
                  placeholder="Enter new password (min 6 characters)"
                  inputRef={newPasswordRef}
                />
                <PasswordInput 
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  show={showConfirmPassword}
                  setShow={handleShowConfirmPassword}
                  placeholder="Confirm new password"
                  inputRef={confirmPasswordRef}
                />
                <button 
                  type="submit"
                  disabled={passwordLoading}
                  style={{padding: '12px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: passwordLoading ? 0.7 : 1, transition: 'all 0.2s'}}
                >
                  {passwordLoading ? '⏳ Updating...' : '🔐 Change Password'}
                </button>
              </form>
            </SettingCard>
          )}

          {/* Notifications Section */}
          {activeSection === 'notifications' && (
            <SettingCard 
              icon={Bell}
              title="Notifications"
              description="Control how and when you receive updates"
              bgColor="#fef3c7"
            >
              <div style={{display: 'flex', flexDirection: 'column'}}>
                <ToggleSwitch 
                  checked={notifications.emailAlerts}
                  onChange={(val) => setNotifications({...notifications, emailAlerts: val})}
                  label="Email Alerts"
                />
                <ToggleSwitch 
                  checked={notifications.newReviews}
                  onChange={(val) => setNotifications({...notifications, newReviews: val})}
                  label="New Reviews Notifications"
                />
                <ToggleSwitch 
                  checked={notifications.weeklyReport}
                  onChange={(val) => setNotifications({...notifications, weeklyReport: val})}
                  label="Weekly Report"
                />
                <ToggleSwitch 
                  checked={notifications.lowRatings}
                  onChange={(val) => setNotifications({...notifications, lowRatings: val})}
                  label="Low Rating Alerts"
                />
              </div>
            </SettingCard>
          )}

          {/* API Section */}
          {activeSection === 'api' && (
            <SettingCard 
              icon={Globe}
              title="API & Integration"
              description="Your API key for integrating Reputation Rocket with other tools"
              bgColor="#f3e8ff"
            >
              <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: '#1f2937', borderRadius: '8px', border: '2px solid #374151'}}>
                  <input 
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    readOnly
                    style={{flex: 1, background: 'transparent', border: 'none', color: '#d1d5db', fontFamily: 'monospace', outline: 'none', fontSize: '13px'}}
                  />
                  <button 
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowApiKey(!showApiKey);
                    }}
                    style={{background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '6px'}}
                  >
                    {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  <button 
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleCopyApiKey();
                    }}
                    style={{background: copied ? '#10b981' : '#667eea', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.2s'}}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p style={{fontSize: '12px', color: '#999'}}>📄 Keep this key secret. Use it to authenticate API requests.</p>
              </div>
            </SettingCard>
          )}

          {/* Appearance Section */}
          {activeSection === 'appearance' && (
            <SettingCard 
              icon={Palette}
              title="Appearance"
              description="Customize how Reputation Rocket looks"
              bgColor="#fce7f3"
            >
              <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                <div>
                  <label style={{fontSize: '13px', fontWeight: '600', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px'}}>Theme</label>
                  <div style={{display: 'flex', gap: '12px'}}>
                    {['light', 'dark', 'auto'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTheme(t)}
                        style={{flex: 1, padding: '12px', borderRadius: '8px', border: theme === t ? '2px solid #667eea' : '2px solid #e5e7eb', background: theme === t ? '#f0f4ff' : 'white', cursor: 'pointer', fontWeight: '500', color: theme === t ? '#667eea' : '#666', transition: 'all 0.2s', textTransform: 'capitalize'}}
                      >
                        {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '🔄'} {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SettingCard>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}