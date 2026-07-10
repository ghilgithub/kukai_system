'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as storage from '@/lib/storage';

// 新規登録画面（2.2）: メールアドレス入力
export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (v: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('メールアドレスを入力してください');
      return;
    }
    if (email.length > 100) {
      setError('メールアドレスは100文字以内で入力してください');
      return;
    }
    if (!validateEmail(email)) {
      setError('正しいメールアドレス形式で入力してください');
      return;
    }
    const existing = storage.getUserByEmail(email);
    if (existing) {
      setError('このメールアドレスはすでに登録されています');
      return;
    }

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 500));
    storage.setPendingEmail(email);
    setIsLoading(false);
    router.push('/register/sent');
  };

  return (
    <div className="page-wrapper page-center">
      <div className="card animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-xl)' }}>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 'var(--space-xs)' }}>新規アカウント登録</h1>
          <p className="text-muted text-sm">まずはメールアドレスを入力してください</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error">{error}</div>}

          {/* 1: txt_mail */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_mail">メールアドレス</label>
            <input
              id="txt_mail"
              name="txt_mail"
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              maxLength={100}
              placeholder="example@email.com"
              required
            />
          </div>

          {/* 2: btn_send_mail */}
          <button
            id="btn_send_mail"
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 'var(--space-md)', padding: '12px' }}
            disabled={isLoading}
          >
            {isLoading ? '送信中...' : '確認メールを送信する'}
          </button>
        </form>

        <p className="text-center text-sm text-muted" style={{ marginTop: 'var(--space-lg)' }}>
          すでにアカウントをお持ちの方は <Link href="/login">ログイン</Link>
        </p>
      </div>
    </div>
  );
}
