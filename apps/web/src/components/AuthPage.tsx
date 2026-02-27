'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function WolfLogo() {
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 mx-auto mb-4">
      {/* Moon */}
      <circle cx="85" cy="25" r="20" fill="#f0b232" opacity="0.9" />
      
      {/* Wolf silhouette howling */}
      <path 
        d="M30 85 
           Q25 80 28 70 
           Q30 60 40 55 
           L45 45 
           Q48 35 55 38 
           L58 30 
           Q60 20 68 25 
           L72 20 
           Q75 15 80 20 
           Q85 25 82 32 
           L78 38 
           Q85 40 88 48 
           Q92 55 90 65 
           Q88 75 85 80 
           L80 85 
           Q75 90 70 88 
           Q65 85 60 88 
           Q55 92 50 88 
           Q45 85 40 88 
           Q35 92 30 85 Z" 
        fill="#4a5568"
      />
      
      {/* Howl lines */}
      <g stroke="#4a5568" strokeWidth="1.5" fill="none" opacity="0.5">
        <path d="M65 15 Q75 8 85 15" />
        <path d="M70 10 Q80 2 90 10" />
      </g>
    </svg>
  );
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { username, email, password };
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        return;
      }
      
      router.refresh();
    } catch {
      setError('Failed to connect to server');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark">
      <div className="w-full max-w-md p-8 bg-bg-secondary rounded-lg">
        <WolfLogo />
        
        <h1 className="text-2xl font-bold text-center mb-2 text-text-primary">
          {isLogin ? 'Welcome to Wolf Den' : 'Join the Pack'}
        </h1>
        <p className="text-center text-text-secondary text-sm mb-6">
          {isLogin ? 'Sign in to rejoin your pack' : 'Create your account'}
        </p>
        
        {error && (
          <div className="mb-4 p-3 bg-danger/20 border border-danger rounded text-danger text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                required={!isLogin}
                minLength={3}
                maxLength={30}
                placeholder="WolfName"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              required
              placeholder="you@pack.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required
              minLength={6}
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="btn-primary w-full">
            {isLogin ? 'Enter the Den' : 'Join the Pack'}
          </button>
        </form>
        
        <p className="mt-4 text-center text-text-secondary text-sm">
          {isLogin ? "Not part of the pack yet?" : 'Already howling with us?'}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary hover:underline"
          >
            {isLogin ? 'Join Now' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
