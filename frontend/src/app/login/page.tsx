'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { Metadata } from 'next';

// ログイン画面（2.10）
export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('メールアドレスとパスワードを入力してください');
      return;
    }

    setIsLoading(true);
    // モックの短い遅延
    await new Promise(r => setTimeout(r, 400));

    const ok = login(email, password);
    setIsLoading(false);

    if (ok) {
      showToast('ログインしました', 'success');
      router.push('/mypage');
    } else {
      setError('メールアドレスまたはパスワードが正しくありません');
    }
  };

  return (
    <div className="page-wrapper page-center">
      <div className="card animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>
        {/* タイトル */}
        <div className="text-center" style={{ marginBottom: 'var(--space-xl)' }}>
          <div style={{
            width: 52, height: 52, background: 'var(--color-crimson)',
            borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', margin: '0 auto var(--space-md)',
            boxShadow: '0 4px 14px rgba(155,35,53,0.3)',
          }}>
            <span style={{ fontFamily: 'var(--font-serif)', color: '#fff', fontSize: '1.4rem' }}>句</span>
          </div>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 'var(--space-xs)' }}>ログイン</h1>
          <p className="text-muted text-sm">句会Webシステムにようこそ</p>
        </div>

        {/* デモ用ヒント */}
        <div className="alert alert-info" style={{ fontSize: '0.8rem', marginBottom: 'var(--space-lg)' }}>
          <strong>デモアカウント:</strong><br />
          メール: demo@example.com<br />
          パスワード: Password1!
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error">{error}</div>}

          {/* 1: txt_login_mail */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_login_mail">
              メールアドレス
            </label>
            <input
              id="txt_login_mail"
              name="txt_login_mail"
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              maxLength={100}
              autoComplete="email"
              placeholder="example@email.com"
              required
            />
          </div>

          {/* 2: txt_login_password */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_login_password">
              パスワード
            </label>
            <input
              id="txt_login_password"
              name="txt_login_password"
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="パスワードを入力"
              required
            />
          </div>

          {/* 3: btn_submit_login */}
          <button
            id="btn_submit_login"
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 'var(--space-md)', padding: '12px' }}
            disabled={isLoading}
          >
            {isLoading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>

        <div className="text-center" style={{ marginTop: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          {/* 4: lnk_forgot_password */}
          <Link id="lnk_forgot_password" href="/password-reset" className="text-sm">
            パスワードをお忘れの方はこちら
          </Link>
          <p className="text-sm text-muted">
            アカウントをお持ちでない方は{' '}
            <Link href="/register">新規登録</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
