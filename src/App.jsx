import React, { useState, useEffect, memo } from 'react';
import { 
  LayoutDashboard, 
  Menu, 
  X, 
  Star,
  LogOut,
  Rocket,
  PlusCircle,
  Loader2,
  Code,
  Copy,
  Check,
  Trash2,
  TrendingUp
} from 'lucide-react';

import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc,
  doc,
  query, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import './App.css';
import Dashboard from './Dashboard';
import SettingsPage from './Settings';
import Widget from './Widget';

const firebaseConfig = {
  apiKey: "AIzaSyCWrvxAGqkgZjnn6u_HkziAGdnnBZhyODw",
  authDomain: "reputation-rocket-a4cfb.firebaseapp.com",
  projectId: "reputation-rocket-a4cfb",
  storageBucket: "reputation-rocket-a4cfb.firebasestorage.app",
  messagingSenderId: "300835925390",
  appId: "1:300835925390:web:b94dc384962b8dfd8908df",
  measurementId: "G-YN0LLVJW00"
};

let app;
let auth;
let db;

try {
  if (configValid(firebaseConfig)) {
      app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
  }
} catch (error) {
  // Already initialized
}

function configValid(config) {
    return config.apiKey !== "AIzaSy...";
}

// --- Auth Component (Enhanced) ---

const AuthScreen = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (!auth) {
        setError("Firebase not connected. Please edit the firebaseConfig in App.jsx.");
        setLoading(false);
        return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', position: 'relative', overflow: 'hidden'}}>
      {/* Animated background shapes */}
      <div style={{position: 'absolute', top: '40px', left: '40px', width: '288px', height: '288px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', filter: 'blur(60px)'}}></div>
      <div style={{position: 'absolute', bottom: '40px', right: '40px', width: '288px', height: '288px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', filter: 'blur(60px)'}}></div>
      
      <div style={{background: 'white', maxWidth: '420px', width: '100%', padding: '32px', borderRadius: '20px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', position: 'relative', zIndex: 10}}>
        <div style={{display: 'flex', justifyContent: 'center', marginBottom: '24px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: 'bold', fontSize: '20px', padding: '8px 16px', borderRadius: '12px'}}>
            <Rocket style={{fill: 'white'}} size={32} />
            <span>Reputation Rocket</span>
          </div>
        </div>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', textAlign: 'center', backgroundImage: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginBottom: '8px'}}>
          {isLogin ? 'Welcome Back' : 'Create Your Account'}
        </h2>
        <p style={{textAlign: 'center', color: '#999', fontSize: '14px', marginBottom: '24px'}}>Manage your 5-star reviews effortlessly</p>
        {error && <div style={{background: '#fee2e2', color: '#dc2626', fontSize: '14px', padding: '12px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #fecaca'}}>{error}</div>}
        <form onSubmit={handleAuth} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
          <div>
            <label style={{fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px'}}>Email Address</label>
            <input 
              type="email" required 
              style={{width: '100%', padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box'}}
              onFocus={(e) => e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)'}
              onBlur={(e) => e.target.style.boxShadow = 'none'}
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
            />
          </div>
          <div>
            <label style={{fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px'}}>Password</label>
            <input 
              type="password" required 
              style={{width: '100%', padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box'}}
              onFocus={(e) => e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)'}
              onBlur={(e) => e.target.style.boxShadow = 'none'}
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} style={{width: '100%', padding: '10px 16px', background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: '500', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', opacity: loading ? 0.7 : 1}}>
            {loading ? <Loader2 style={{animation: 'spin 1s linear infinite'}} /> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>
        <div style={{marginTop: '24px', textAlign: 'center', fontSize: '14px'}}>
          <button onClick={() => setIsLogin(!isLogin)} style={{color: '#667eea', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer'}}>
            {isLogin ? '✨ Need an account? Sign Up' : '👤 Have an account? Log In'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// --- Add Review Form (Enhanced) ---

const AddReviewForm = ({ userId, onSuccess }) => {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db) return alert("Database not connected");
    setLoading(true);
    try {
      await addDoc(collection(db, 'users', userId, 'reviews'), {
        author: name,
        rating: Number(rating),
        text: text,
        source: 'Manual',
        createdAt: serverTimestamp()
      });
      setName('');
      setText('');
      setRating(5);
      if (onSuccess) onSuccess();
    } catch (error) {
      alert("Error saving review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{background: 'linear-gradient(135deg, rgba(219,234,254,0.8) 0%, rgba(224,231,255,0.8) 100%)', padding: '24px', borderRadius: '12px', border: '2px solid #c7d2fe', marginBottom: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)'}}>
      <h3 style={{fontWeight: 'bold', fontSize: '18px', color: '#1f2937', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px'}}>
        <PlusCircle size={20} style={{color: '#10b981'}} /> Manually Add Review
      </h3>
      <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
        <div>
          <label style={{fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px'}}>Customer Name</label>
          <input 
            type="text" required 
            style={{width: '100%', padding: '8px 12px', border: '2px solid #c7d2fe', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', background: 'white', color: '#000000'}}
            onFocus={(e) => e.target.style.borderColor = '#10b981'}
            onBlur={(e) => e.target.style.borderColor = '#c7d2fe'}
            value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe"
          />
        </div>
        <div>
           <label style={{fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px'}}>Rating</label>
           <div style={{display: 'flex', gap: '8px', marginTop: '8px'}}>
             {[1, 2, 3, 4, 5].map((star) => (
               <button 
                 key={star} 
                 type="button" 
                 onClick={() => setRating(star)} 
                 style={{outline: 'none', cursor: 'pointer', transition: 'transform 0.2s', background: 'none', border: 'none', padding: 0}}
                 onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                 onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
               >
                 <Star size={28} style={{fill: star <= rating ? '#fbbf24' : 'none', color: star <= rating ? '#fbbf24' : '#d1d5db'}} />
               </button>
             ))}
           </div>
        </div>
        <div>
          <label style={{fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px'}}>Review Text</label>
          <textarea 
            required 
            style={{width: '100%', padding: '12px', border: '2px solid #c7d2fe', borderRadius: '8px', fontSize: '14px', minHeight: '100px', outline: 'none', boxSizing: 'border-box', background: 'white', fontFamily: 'inherit', color: '#000000'}}
            onFocus={(e) => e.target.style.borderColor = '#10b981'}
            onBlur={(e) => e.target.style.borderColor = '#c7d2fe'}
            value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the review text here..."
          />
        </div>
        <button 
          type="submit" 
          disabled={loading} 
          style={{padding: '10px 16px', background: 'linear-gradient(90deg, #10b981 0%, #14b8a6 100%)', color: 'white', fontSize: '14px', fontWeight: '500', borderRadius: '8px', border: 'none', cursor: 'pointer', width: '100%', opacity: loading ? 0.7 : 1, transition: 'all 0.2s'}}
        >
          {loading ? 'Saving...' : '✅ Add Review'}
        </button>
      </form>
    </div>
  );
};

// --- Reviews List (Enhanced) ---

const ReviewsList = ({ userId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db) return;

    const q = query(collection(db, 'users', userId, 'reviews'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      docs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
      setReviews(docs);
      setLoading(false);
    }, (err) => {
        console.log(err);
        setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  const handleDelete = async (reviewId) => {
      if(window.confirm('Are you sure you want to delete this review?')) {
          await deleteDoc(doc(db, 'users', userId, 'reviews', reviewId));
      }
  }

  if (loading) return <div style={{padding: '32px', textAlign: 'center', color: '#999', background: '#f9fafb', borderRadius: '12px'}}>⏳ Loading reviews...</div>;

  const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

  const colors = [
    {bg: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)', text: '#1e40af', borderColor: '#93c5fd'},
    {bg: 'linear-gradient(135deg, #f3e8ff 0%, #fce7f3 100%)', text: '#6b21a8', borderColor: '#d8b4fe'},
    {bg: 'linear-gradient(135deg, #fce7f3 0%, #fecdd3 100%)', text: '#be185d', borderColor: '#f472b6'},
    {bg: 'linear-gradient(135deg, #d1fae5 0%, #dbeafe 100%)', text: '#065f46', borderColor: '#6ee7b7'},
    {bg: 'linear-gradient(135deg, #fed7aa 0%, #fef3c7 100%)', text: '#92400e', borderColor: '#fbbf24'}
  ];

  return (
    <div>
      {reviews.length > 0 && (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px'}}>
          <div style={{background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)', padding: '16px', borderRadius: '12px', border: '2px solid #93c5fd'}}>
            <div style={{fontSize: '24px', fontWeight: 'bold', color: '#1e40af'}}>{reviews.length}</div>
            <div style={{fontSize: '12px', color: '#1e40af', fontWeight: '600', marginTop: '4px'}}>Total Reviews</div>
          </div>
          <div style={{background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', padding: '16px', borderRadius: '12px', border: '2px solid #fbbf24'}}>
            <div style={{fontSize: '24px', fontWeight: 'bold', color: '#92400e'}}>⭐ {avgRating}</div>
            <div style={{fontSize: '12px', color: '#92400e', fontWeight: '600', marginTop: '4px'}}>Avg Rating</div>
          </div>
          <div style={{background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', padding: '16px', borderRadius: '12px', border: '2px solid #6ee7b7'}}>
            <div style={{fontSize: '24px', fontWeight: 'bold', color: '#065f46'}}>{reviews.length > 0 ? Math.round((reviews.filter(r => r.rating === 5).length / reviews.length) * 100) : 0}%</div>
            <div style={{fontSize: '12px', color: '#065f46', fontWeight: '600', marginTop: '4px'}}>5-Star Rate</div>
          </div>
        </div>
      )}
      
      <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
        {reviews.map((review, idx) => (
          <div key={review.id} style={{background: 'white', padding: '16px', borderRadius: '12px', border: '2px solid #e5e7eb', display: 'flex', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'all 0.2s'}}>
            <div style={{width: '40px', height: '40px', background: colors[idx % 5].bg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: colors[idx % 5].text, flexShrink: 0, border: `2px solid ${colors[idx % 5].borderColor}`}}>
              {review.author ? review.author.charAt(0).toUpperCase() : '?'}
            </div>
            <div style={{flex: 1}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px'}}>
                <h4 style={{fontWeight: '600', color: '#1f2937'}}>{review.author}</h4>
                <button onClick={() => handleDelete(review.id)} style={{color: '#d1d5db', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: 0}} onMouseEnter={(e) => e.target.style.color = '#ef4444'} onMouseLeave={(e) => e.target.style.color = '#d1d5db'} title="Delete Review">
                    <Trash2 size={16} />
                </button>
              </div>
              <div style={{display: 'flex', color: '#fbbf24', marginBottom: '8px'}}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} style={{fill: i < review.rating ? 'currentColor' : 'none'}} />
                ))}
              </div>
              <p style={{color: '#666', fontSize: '14px'}}>{review.text}</p>
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <div style={{textAlign: 'center', padding: '32px', background: '#f9fafb', borderRadius: '12px', color: '#999'}}>📝 No reviews yet. Add one above!</div>
        )}
      </div>
    </div>
  );
};

// --- Widget Generator ---

const WidgetGenerator = ({ userId }) => {
    const [copied, setCopied] = useState(false);
    const widgetUrl = `https://reputation-rocket.vercel.app/widget/${userId}`;
    const embedCode = `<iframe src="${widgetUrl}" width="100%" height="600" frameborder="0" style="border: none; border-radius: 12px;"></iframe>`;
    
    const handleCopy = () => {
        navigator.clipboard.writeText(embedCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.5s ease-in'}}>
            <div style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', padding: '32px', color: 'white', boxShadow: '0 10px 25px rgba(0,0,0,0.15)'}}>
                <h2 style={{fontSize: '28px', fontWeight: 'bold', marginBottom: '8px'}}>🚀 Embed Your Reviews</h2>
                <p style={{color: 'rgba(255,255,255,0.9)'}}>Copy the code below and paste it into your website's HTML to display your beautiful 5-star reviews.</p>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px'}}>
                {/* Code Section */}
                <div style={{background: '#1f2937', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', border: '2px solid #374151'}}>
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px'}}>
                        <span style={{color: '#9ca3af', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'monospace'}}>
                            <Code size={16} /> HTML Snippet
                        </span>
                        <button 
                            onClick={handleCopy}
                            style={{fontSize: '12px', padding: '6px 12px', borderRadius: '20px', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: copied ? '#10b981' : '#667eea', color: 'white', transition: 'all 0.2s', transform: copied ? 'scale(1.05)' : 'scale(1)'}}
                        >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                            {copied ? 'Copied!' : 'Copy Code'}
                        </button>
                    </div>
                    <code style={{display: 'block', fontFamily: 'monospace', fontSize: '14px', color: '#d1d5db', wordBreak: 'break-all', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)'}}>
                        {embedCode}
                    </code>
                </div>

                {/* Preview Section */}
                <div style={{border: '2px solid #e5e7eb', borderRadius: '12px', padding: '16px', background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
                    <div style={{fontSize: '12px', color: '#999', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px', textAlign: 'center'}}>📱 Widget Preview</div>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '12px', pointerEvents: 'none', opacity: 0.8, transform: 'scale(0.95)', transformOrigin: 'top'}}>
                        <div style={{background: 'white', padding: '16px', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px'}}>
                                <div style={{width: '32px', height: '32px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '12px'}}>JD</div>
                                <div>
                                    <div style={{fontWeight: 'bold', color: '#1f2937', fontSize: '14px'}}>John Doe</div>
                                    <div style={{display: 'flex', color: '#fbbf24'}}><Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /></div>
                                </div>
                            </div>
                            <p style={{fontSize: '12px', color: '#666'}}>This is exactly how your reviews will look on your website.</p>
                        </div>
                        <div style={{background: 'white', padding: '16px', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'}}>
                             <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px'}}>
                                <div style={{width: '32px', height: '32px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '12px'}}>SM</div>
                                <div>
                                    <div style={{fontWeight: 'bold', color: '#1f2937', fontSize: '14px'}}>Sarah M.</div>
                                    <div style={{display: 'flex', color: '#fbbf24'}}><Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /> <Star size={12} style={{fill: 'currentColor'}} /></div>
                                </div>
                            </div>
                            <p style={{fontSize: '12px', color: '#666'}}>Great service and amazing results!</p>
                        </div>
                    </div>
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
};

// Memoize all tab components to prevent re-renders
const MemoizedDashboard = memo(Dashboard);
const MemoizedSettingsPage = memo(SettingsPage);

// --- Main App ---

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!auth) {
        setAuthLoading(false);
        return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => { if (auth) await signOut(auth); };

  if (authLoading) return <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Loader2 style={{animation: 'spin 1s linear infinite', color: 'white'}} size={40} /></div>;
  if (!user) return <AuthScreen />;

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'widget', label: 'Get Widget', icon: Code },
    { id: 'settings', label: 'Settings', icon: null }
  ];

  const sidebarWidth = isSmallScreen ? 0 : 256;
  const showSidebar = !isSmallScreen || isMobileMenuOpen;

  return (
    <div style={{minHeight: '100vh', background: '#f9fafb', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', color: '#1f2937', width: '100vw', maxWidth: '100%', overflowX: 'hidden'}}>
      {/* Navigation */}
      <nav style={{background: 'white', borderBottom: '2px solid #e5e7eb', height: '64px', position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: '16px', paddingRight: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} style={{padding: '8px', background: '#f3f4f6', borderRadius: '8px', border: 'none', cursor: 'pointer', display: isSmallScreen ? 'block' : 'none'}}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: 'bold', fontSize: '18px', padding: '6px 12px', borderRadius: '8px'}}>
            <Rocket style={{fill: 'white'}} size={24} />
            <span style={{display: isSmallScreen ? 'none' : 'inline'}}>Reputation Rocket</span>
            <span style={{display: isSmallScreen ? 'inline' : 'none'}}>RR</span>
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
          <span style={{fontSize: '14px', color: '#999', display: isSmallScreen ? 'none' : 'block'}}>{user.email}</span>
          <button onClick={handleLogout} style={{padding: '8px', background: 'none', border: 'none', borderRadius: '8px', color: '#666', cursor: 'pointer', transition: 'all 0.2s'}} onMouseEnter={(e) => {e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'}} onMouseLeave={(e) => {e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#666'}}><LogOut size={20} /></button>
        </div>
      </nav>

      {/* Sidebar */}
      {showSidebar && (
        <aside style={{position: 'fixed', left: 0, top: '64px', bottom: 0, background: 'white', borderRight: '2px solid #e5e7eb', padding: '12px', width: '256px', overflowY: 'auto', zIndex: 40}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
            {navItems.map((item) => (
              <button 
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (isSmallScreen) setIsMobileMenuOpen(false);
                }}
                style={{width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', border: 'none', cursor: 'pointer', transition: 'all 0.2s', background: activeTab === item.id ? 'linear-gradient(135deg, rgba(102,126,234,0.1) 0%, rgba(118,75,162,0.1) 100%)' : 'transparent', color: activeTab === item.id ? '#667eea' : '#666', borderLeft: activeTab === item.id ? '4px solid #667eea' : '4px solid transparent'}}
              >
                {item.icon ? <item.icon size={20} /> : <span>⚙️</span>} {item.label}
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Overlay for mobile */}
      {isSmallScreen && isMobileMenuOpen && (
        <div 
          style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 30}}
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main style={{paddingTop: '80px', paddingBottom: '32px', paddingLeft: '16px', paddingRight: '16px', marginLeft: isSmallScreen ? 0 : 256, transition: 'margin-left 0.2s', boxSizing: 'border-box', minHeight: '100vh'}}>
        <div style={{maxWidth: '1024px', margin: '0 auto'}}>

          {activeTab === 'dashboard' && (
            <Dashboard />
          )}
          {activeTab === 'reviews' && (
            <div style={{animation: 'fadeIn 0.5s ease-in'}}>
              <h1 style={{fontSize: '28px', fontWeight: 'bold', backgroundImage: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginBottom: '8px'}}>Review Manager</h1>
              <p style={{color: '#999', marginBottom: '24px'}}>Manage and track all your customer reviews in one place</p>
              <AddReviewForm userId={user.uid} onSuccess={() => {}} />
              <h3 style={{fontWeight: 'bold', fontSize: '16px', color: '#1f2937', marginBottom: '16px', marginTop: '32px', display: 'flex', alignItems: 'center', gap: '8px'}}><Star size={20} style={{color: '#fbbf24'}} /> Your Database Data</h3>
              <ReviewsList userId={user.uid} />
            </div>
          )}
          {activeTab === 'widget' && (
              <WidgetGenerator userId={user.uid} />
          )}
          {activeTab === 'settings' && (
            <MemoizedSettingsPage user={user} />
          )}
        </div>
      </main>

      <style>{`
        * {
          margin: 0;
          padding: 0;
        }
        html, body, #root {
          width: 100%;
          max-width: 100%;
          overflow-x: hidden;
          background: #f9fafb;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// Widget Page Component
const WidgetPage = ({ userId }) => {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Loader2 style={{ animation: 'spin 1s linear infinite', color: '#667eea' }} size={40} />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f9fafb',
      padding: '20px'
    }}>
      <Widget userId={userId} />
    </div>
  );
};

export default App;