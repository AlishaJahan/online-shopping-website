"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import styles from './page.module.css';

function LoginContent() {
  const router = useRouter();
  const { user, login, register, sendOTP, isAuthenticated, isOfflineAuth } = useAuth();

  // Tabs: 'login' | 'register'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // OTP States
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpExpiryCountdown, setOtpExpiryCountdown] = useState(300); // 5 minutes (300s)
  const [resendCooldown, setResendCooldown] = useState(0); // 60s resend cooldown
  const [otpMessage, setOtpMessage] = useState('');
  
  // Form submission indicators
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  // Handle countdown timers
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpSent) {
      interval = setInterval(() => {
        setOtpExpiryCountdown((prev) => (prev > 0 ? prev - 1 : 0));
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendOTP = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setError('');
    setOtpMessage('');

    if (!name.trim()) {
      setError('Name is required for registration');
      return;
    }
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const result = await sendOTP(email);
      if (!result.success) {
        setError(result.error || 'Failed to send verification code');
      } else {
        setOtpSent(true);
        setOtpExpiryCountdown(300);
        setResendCooldown(60);
        setOtpMessage('Verification code sent! Please check your inbox or server console.');
        setOtp('');
      }
    } catch (err) {
      setError('Failed to request verification code. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditDetails = () => {
    setOtpSent(false);
    setOtp('');
    setOtpMessage('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOtpMessage('');
    
    if (activeTab === 'login') {
      if (!email.trim() || !password) {
        setError('Please fill in all required fields');
        return;
      }
      setLoading(true);
      try {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.error || 'Failed to login');
        } else {
          router.push('/');
        }
      } catch (err: unknown) {
        setError('Something went wrong. Please check your credentials.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      if (!otpSent) {
        await handleSendOTP();
      } else {
        if (!otp.trim()) {
          setError('Please enter the verification code');
          return;
        }
        if (otp.length !== 6) {
          setError('Verification code must be exactly 6 digits');
          return;
        }
        if (otpExpiryCountdown === 0) {
          setError('Verification code has expired. Please request a new one.');
          return;
        }
        
        setLoading(true);
        try {
          const result = await register(name, email, password, otp);
          if (!result.success) {
            setError(result.error || 'Registration failed');
          } else {
            router.push('/');
          }
        } catch (err: unknown) {
          setError('Something went wrong. Please check your details and try again.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    }
  };

  const toggleTab = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    setError('');
    setOtpMessage('');
    setName('');
    setEmail('');
    setPassword('');
    setOtp('');
    setOtpSent(false);
    setShowPassword(false);
  };

  return (
    <div className={styles.loginCard}>
      
      {/* Tab Selectors */}
      <div className={styles.tabs}>
        <button
          onClick={() => toggleTab('login')}
          className={`${styles.tab} ${activeTab === 'login' ? styles.activeTab : ''}`}
        >
          Login
        </button>
        <button
          onClick={() => toggleTab('register')}
          className={`${styles.tab} ${activeTab === 'register' ? styles.activeTab : ''}`}
        >
          Sign Up
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className={styles.formBody}>
        
        <div className={styles.titleSection}>
          <h1 className={styles.title}>
            {activeTab === 'login' ? 'Welcome Back!' : 'Create Account'}
          </h1>
          <p className={styles.subtitle}>
            {activeTab === 'login' 
              ? 'Access your orders, wishlist, and profile' 
              : 'Join ShopKart to experience premium shopping'}
          </p>
        </div>

        {/* Error Callout */}
        {error && <div className={styles.errorCallout}>{error}</div>}

        {/* Success Callout */}
        {otpMessage && <div className={styles.successCallout}>{otpMessage}</div>}

        {/* Form Inputs */}
        {activeTab === 'register' && (
          <div className={styles.formGroup}>
            <label className={styles.label}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              required
              disabled={otpSent}
            />
          </div>
        )}

        <div className={styles.formGroup}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className={styles.label}>Email Address</label>
            {activeTab === 'register' && otpSent && (
              <button
                type="button"
                onClick={handleEditDetails}
                className={styles.editLink}
              >
                Change Email
              </button>
            )}
          </div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
            disabled={activeTab === 'register' && otpSent}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Password</label>
          <div className={styles.passwordWrapper}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={activeTab === 'register' && otpSent}
              className={styles.passwordInputField}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={styles.passwordToggleBtn}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.eyeIcon} width="20" height="20">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.eyeIcon} width="20" height="20">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* OTP Input Section */}
        {activeTab === 'register' && otpSent && (
          <div className={`${styles.formGroup} ${styles.otpSection}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className={styles.label}>Verification Code (OTP)</label>
              <span className={otpExpiryCountdown > 0 ? styles.timer : styles.timerExpired}>
                {otpExpiryCountdown > 0 
                  ? `Expires in ${formatTime(otpExpiryCountdown)}` 
                  : 'Code expired!'}
              </span>
            </div>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className={styles.otpInput}
              required
            />
            <div className={styles.otpActions}>
              <button
                type="button"
                disabled={resendCooldown > 0}
                onClick={handleSendOTP}
                className={styles.resendBtn}
              >
                {resendCooldown > 0 
                  ? `Resend OTP in ${resendCooldown}s` 
                  : 'Resend OTP'}
              </button>
            </div>
          </div>
        )}

        {/* Action Button */}
        <button
          type="submit"
          disabled={loading}
          className={`btn btn-primary ${styles.submitBtn}`}
          style={{ width: '100%', marginTop: '10px' }}
        >
          {loading 
            ? 'PROCESSING...' 
            : activeTab === 'login' 
              ? 'LOG IN' 
              : !otpSent 
                ? 'SEND OTP' 
                : 'VERIFY & CREATE ACCOUNT'}
        </button>

        {/* Fallback info notification */}
        <div className={styles.infoNotice}>
          ℹ️ <strong>Offline Demo:</strong> If your MySQL database is offline, entering any email/password will register a simulated demo user locally so you can test!
        </div>

      </form>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0', minHeight: '60vh', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    }>
      <Navbar />
      <main className={styles.main}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <LoginContent />
        </div>
      </main>
      <Footer />
    </Suspense>
  );
}
