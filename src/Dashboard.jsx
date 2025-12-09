import React, { useState, useEffect } from 'react';
import { TrendingUp, Star, Users, MessageSquare, Activity, Calendar, Award, Zap } from 'lucide-react';
import { getFirestore, collection, query, onSnapshot } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalReviews: 0,
    avgRating: 0,
    fiveStarCount: 0,
    fiveStarPercentage: 0,
    recentReviews: []
  });
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const auth = getAuth();
    const db = getFirestore();
    
    const user = auth.currentUser;
    if (!user) return;

    // Extract name from email or use first part
    const name = user.displayName || user.email.split('@')[0];
    setUserName(name.charAt(0).toUpperCase() + name.slice(1));

    const q = query(collection(db, 'users', user.uid, 'reviews'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviews = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const total = reviews.length;
      const avgRating = total > 0 ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / total).toFixed(1) : 0;
      const fiveStars = reviews.filter(r => r.rating === 5).length;
      const fiveStarPercentage = total > 0 ? Math.round((fiveStars / total) * 100) : 0;

      setStats({
        totalReviews: total,
        avgRating: parseFloat(avgRating),
        fiveStarCount: fiveStars,
        fiveStarPercentage: fiveStarPercentage,
        recentReviews: reviews.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 5)
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px'}}>
        <div style={{fontSize: '18px', color: '#999'}}>⏳ Loading dashboard...</div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, label, value, color, trend }) => (
    <div style={{background: 'white', padding: '20px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.2s'}} onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'} onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px'}}>
        <span style={{fontSize: '12px', fontWeight: '600', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>{label}</span>
        <div style={{background: `${color}20`, padding: '8px', borderRadius: '8px'}}>
          <Icon size={20} style={{color: color}} />
        </div>
      </div>
      <div style={{fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px'}}>{value}</div>
      {trend && <div style={{fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px'}}><TrendingUp size={14} /> {trend}</div>}
    </div>
  );

  return (
    <div style={{animation: 'fadeIn 0.5s ease-in'}}>
      {/* Greeting Header */}
      <div style={{marginBottom: '32px', paddingBottom: '24px', borderBottom: '2px solid #e5e7eb'}}>
        <h1 style={{fontSize: '36px', fontWeight: 'bold', backgroundImage: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginBottom: '8px'}}>👋 Hello, {userName}!</h1>
        <p style={{color: '#999', fontSize: '16px'}}>Your reputation metrics at a glance</p>
      </div>

      {/* Main Stats Grid */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px'}}>
        <StatCard 
          icon={MessageSquare}
          label="Total Reviews"
          value={stats.totalReviews}
          color="#667eea"
          trend={stats.totalReviews > 0 ? '100% collected' : 'No reviews yet'}
        />
        <StatCard 
          icon={Star}
          label="Average Rating"
          value={`⭐ ${stats.avgRating}`}
          color="#fbbf24"
          trend={stats.avgRating >= 4.5 ? 'Excellent' : stats.avgRating >= 4 ? 'Very Good' : 'Good'}
        />
        <StatCard 
          icon={Award}
          label="5-Star Reviews"
          value={`${stats.fiveStarPercentage}%`}
          color="#10b981"
          trend={`${stats.fiveStarCount} reviews`}
        />
        <StatCard 
          icon={Zap}
          label="Reputation Score"
          value={`${Math.round((stats.avgRating / 5) * 100)}%`}
          color="#ec4899"
          trend="Overall strength"
        />
      </div>

      {/* Charts Section */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '32px'}}>
        {/* Rating Distribution */}
        <div style={{background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
          <h3 style={{fontSize: '16px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px'}}>⭐ Rating Distribution</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.recentReviews.filter(r => r.rating === rating).length;
              const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
              return (
                <div key={rating}>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '6px'}}>
                    <span style={{fontSize: '14px', color: '#666', fontWeight: '500'}}>{rating} ⭐</span>
                    <span style={{fontSize: '14px', color: '#999'}}>{count} reviews ({Math.round(percentage)}%)</span>
                  </div>
                  <div style={{height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden'}}>
                    <div style={{height: '100%', background: `linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)`, width: `${percentage}%`, transition: 'width 0.3s ease'}}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
          <h3 style={{fontSize: '16px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px'}}>📈 Quick Insights</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
            <div style={{padding: '12px', background: '#f0fdf4', borderLeft: '4px solid #10b981', borderRadius: '6px'}}>
              <div style={{fontSize: '13px', color: '#666', marginBottom: '4px'}}>Positive Reviews</div>
              <div style={{fontSize: '20px', fontWeight: 'bold', color: '#10b981'}}>{stats.fiveStarCount + (stats.recentReviews.filter(r => r.rating === 4).length)}</div>
            </div>
            <div style={{padding: '12px', background: '#fef3c7', borderLeft: '4px solid #fbbf24', borderRadius: '6px'}}>
              <div style={{fontSize: '13px', color: '#666', marginBottom: '4px'}}>Average Rating Trend</div>
              <div style={{fontSize: '20px', fontWeight: 'bold', color: '#fbbf24'}}>↗️ Strong</div>
            </div>
            <div style={{padding: '12px', background: '#dbeafe', borderLeft: '4px solid #667eea', borderRadius: '6px'}}>
              <div style={{fontSize: '13px', color: '#666', marginBottom: '4px'}}>Engagement</div>
              <div style={{fontSize: '20px', fontWeight: 'bold', color: '#667eea'}}>{stats.totalReviews > 0 ? 'Active' : 'No data'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reviews */}
      <div style={{background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
        <h3 style={{fontSize: '16px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px'}}>💬 Recent Reviews</h3>
        {stats.recentReviews.length > 0 ? (
          <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
            {stats.recentReviews.map((review, idx) => {
              const colors = [
                {bg: '#dbeafe', text: '#1e40af'},
                {bg: '#f3e8ff', text: '#6b21a8'},
                {bg: '#fce7f3', text: '#be185d'},
                {bg: '#d1fae5', text: '#065f46'},
                {bg: '#fed7aa', text: '#92400e'}
              ];
              const color = colors[idx % 5];
              return (
                <div key={review.id} style={{padding: '16px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', transition: 'all 0.2s'}} onMouseEnter={(e) => {e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.borderColor = '#d1d5db'}} onMouseLeave={(e) => {e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = '#e5e7eb'}}>
                  <div style={{display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'center'}}>
                    <div style={{width: '36px', height: '36px', background: color.bg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: color.text, fontSize: '14px'}}>
                      {review.author ? review.author.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div style={{flex: 1}}>
                      <div style={{fontWeight: '600', color: '#1f2937', fontSize: '14px'}}>{review.author || 'Anonymous'}</div>
                      <div style={{fontSize: '12px', color: '#999', marginTop: '2px'}}>
                        {review.createdAt ? new Date(review.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                      </div>
                    </div>
                    <div style={{display: 'flex', color: '#fbbf24', gap: '2px'}}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} style={{fill: i < review.rating ? 'currentColor' : 'none'}} />
                      ))}
                    </div>
                  </div>
                  <p style={{color: '#666', fontSize: '14px', lineHeight: '1.5'}}>{review.text}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>
            <MessageSquare size={48} style={{color: '#ddd', margin: '0 auto 16px'}} />
            <p>No reviews yet. Start collecting feedback! 📝</p>
          </div>
        )}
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