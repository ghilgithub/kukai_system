'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import * as storage from '@/lib/storage';

// パスワードリセット（メール送信）画面（2.11）
export default function PasswordResetPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('メールアドレスを入力してください'); return; }
    if (email.length > 100) { setError('100文字以内で入力してください'); return; }
    if (!validateEmail(email)) { setError('正しいメールアドレス形式で入力してください'); return; }

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 500));
    // モック: トークン生成
    const token = Math.random().toString(36).slice(2, 10).toUpperCase();
    storage.setResetToken(email, token);
    setIsLoading(false);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="page-wrapper page-center">
        <div className="card text-center animate-fade-in-up" style={{ width: '100%', maxWidth: 480 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>✉️</div>
          <h1 style={{ fontSize: '1.3rem', marginBottom: 'var(--space-md)' }}>再設定メールを送信しました</h1>
          <p className="text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
            {email} 宛にパスワード再設定用のURLを送信しました。
          </p>
          <div className="alert alert-info" style={{ textAlign: 'left', marginBottom: 'var(--space-lg)' }}>
            <strong>モック：</strong> 実際にはメールは届きません。
            <br />下のリンクから直接パスワード変更画面に進めます。
          </div>
          <Link href="/password-reset/confirm" className="btn btn-primary" style={{ marginBottom: 'var(--space-md)' }}>
            パスワードを変更する（モック）
          </Link>
          <br />
          <Link href="/login" className="text-sm text-muted">ログイン画面へ戻る</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper page-center">
      <div className="card animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-xl)' }}>
          <h1 style={{ fontSize: '1.3rem', marginBottom: 'var(--space-xs)' }}>パスワードの再設定</h1>
          <p className="text-muted text-sm">登録済みのメールアドレスを入力してください</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error">{error}</div>}

          {/* 1: txt_reset_mail */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_reset_mail">登録メールアドレス</label>
            <input
              id="txt_reset_mail"
              name="txt_reset_mail"
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              maxLength={100}
              placeholder="example@email.com"
              required
            />
            <span className="form-hint">※登録済みかどうかの確認は行いません</span>
          </div>

          {/* 2: btn_send_reset_mail */}
          <button
            id="btn_send_reset_mail"
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 'var(--space-md)', padding: '12px' }}
            disabled={isLoading}
          >
            {isLoading ? '送信中...' : '再設定メールを送信'}
          </button>
        </form>

        <p className="text-center text-sm text-muted" style={{ marginTop: 'var(--space-lg)' }}>
          <Link href="/login">ログイン画面へ戻る</Link>
        </p>
      </div>
    </div>
  );
}
