'use client';
import { useEffect } from 'react';

export default function RedirectClient({ token }: { token: string }) {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('Redirect page loaded, token:', token);
      
      try {
        localStorage.setItem('redirect_token', token);
        console.log('Token saved to localStorage successfully');
      } catch (error) {
        console.error('Error saving token to localStorage:', error);
      }

      const timeout = setTimeout(() => {
        console.log('Redirecting to Google Search...');
        window.location.href = 'https://www.google.com/search?q=indianchapter.com';
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [token]);

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h2>Redirecting...</h2>
      <img
        src="/images/short.jpg"
        alt="Select this website"
        style={{ width: '100%', maxWidth: '800px', minHeight: '500px', height: 'auto', margin: '40px auto', display: 'block', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', objectFit: 'cover' }}
      />
      <p>Redirecting in 4 seconds...</p>
    </div>
  );
} 