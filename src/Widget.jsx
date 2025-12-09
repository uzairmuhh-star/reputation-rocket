import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { getFirestore, collection, query, onSnapshot } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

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
let db;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (error) {
  console.log('Firebase already initialized');
}

export default function Widget({ userId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !userId) {
      setLoading(false);
      return;
    }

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

  const colors = [
    { bg: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)', text: '#1e40af', borderColor: '#93c5fd' },
    { bg: 'linear-gradient(135deg, #f3e8ff 0%, #fce7f3 100%)', text: '#6b21a8', borderColor: '#d8b4fe' },
    { bg: 'linear-gradient(135deg, #fce7f3 0%, #fecdd3 100%)', text: '#be185d', borderColor: '#f472b6' },
    { bg: 'linear-gradient(135deg, #d1fae5 0%, #dbeafe 100%)', text: '#065f46', borderColor: '#6ee7b7' },
    { bg: 'linear-gradient(135deg, #fed7aa 0%, #fef3c7 100%)', text: '#92400e', borderColor: '#fbbf24' }
  ];

  if (loading) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: '#999',
        background: '#f9fafb',
        borderRadius: '8px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        ⏳ Loading reviews...
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: '#999',
        background: '#f9fafb',
        borderRadius: '8px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        📝 No reviews yet
      </div>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px',
      background: '#f9fafb',
      borderRadius: '12px',
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Header */}
      <div style={{
        marginBottom: '20px',
        paddingBottom: '16px',
        borderBottom: '2px solid #e5e7eb'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#1f2937',
            margin: 0
          }}>
            ⭐ Customer Reviews
          </h3>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#fef3c7',
            padding: '6px 12px',
            borderRadius: '8px',
            border: '2px solid #fbbf24'
          }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#92400e' }}>
              {avgRating}
            </span>
            <Star size={16} style={{ fill: '#fbbf24', color: '#fbbf24' }} />
          </div>
        </div>
        <p style={{
          fontSize: '13px',
          color: '#999',
          margin: 0
        }}>
          {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
        </p>
      </div>

      {/* Reviews List */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        maxHeight: '600px',
        overflowY: 'auto',
        paddingRight: '8px'
      }}>
        {reviews.map((review, idx) => (
          <div
            key={review.id}
            style={{
              background: 'white',
              padding: '14px',
              borderRadius: '8px',
              border: '2px solid #e5e7eb',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'all 0.2s'
            }}
          >
            {/* Author and Stars */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: colors[idx % 5].bg,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  color: colors[idx % 5].text,
                  flexShrink: 0,
                  border: `2px solid ${colors[idx % 5].borderColor}`,
                  fontSize: '13px'
                }}>
                  {review.author ? review.author.charAt(0).toUpperCase() : '?'}
                </div>
                <div>
                  <h4 style={{
                    fontWeight: '600',
                    color: '#1f2937',
                    margin: 0,
                    fontSize: '13px'
                  }}>
                    {review.author || 'Anonymous'}
                  </h4>
                  <div style={{
                    display: 'flex',
                    color: '#fbbf24',
                    gap: '2px'
                  }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        style={{
                          fill: i < review.rating ? 'currentColor' : 'none',
                          color: i < review.rating ? '#fbbf24' : '#e5e7eb'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Review Text */}
            <p style={{
              fontSize: '13px',
              color: '#666',
              margin: 0,
              lineHeight: '1.5'
            }}>
              {review.text}
            </p>
          </div>
        ))}
      </div>

      {/* Powered by Footer */}
      <div style={{
        marginTop: '16px',
        paddingTop: '12px',
        borderTop: '1px solid #e5e7eb',
        textAlign: 'center'
      }}>
        <a
          href="https://reputation-rocket.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: '11px',
            color: '#999',
            textDecoration: 'none',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.color = '#667eea'}
          onMouseLeave={(e) => e.target.style.color = '#999'}
        >
          Powered by Reputation Rocket 🚀
        </a>
      </div>
    </div>
  );
}