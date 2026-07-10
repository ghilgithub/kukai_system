'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import * as storage from '@/lib/storage';

// ユーザ情報入力画面（2.4）
export default function RegisterConfirmPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!username.trim()) e.username = 'ユーザ名を入力してください';
    else if (username.length > 20) e.username = 'ユーザ名は20文字以内で入力してください';

    const pwRe = /^(?=.*[a-zA-Z])(?=.*\d).{8,32}$/;
    if (!password) e.password = 'パスワードを入力してください';
    else if (!pwRe.test(password)) e.password = '8〜32文字で、英字・数字を含めてください';

    if (!rePassword) e.rePassword = 'パスワード（確認）を入力してください';
    else if (password !== rePassword) e.rePassword = 'パスワードが一致しません';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const pendingEmail = storage.getPendingEmail();
    const email = pendingEmail || `user_${storage.generateId()}@mock.example.com`;

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));
    register(username, email, password);
    setIsLoading(false);
    router.push('/register/complete');
  };

  const isValid = username && password && rePassword && password === rePassword;

  return (
    <div className="page-wrapper page-center">
      <div className="card animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-xl)' }}>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 'var(--space-xs)' }}>アカウント情報の入力</h1>
          <p className="text-muted text-sm">ユーザ名とパスワードを設定してください</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* 1: txt_username */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_username">ユーザ名</label>
            <input
              id="txt_username"
              name="txt_username"
              type="text"
              className="form-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              maxLength={20}
              placeholder="俳号（最大20文字）"
            />
            {errors.username && <p className="form-error">{errors.username}</p>}
          </div>

          {/* 2: txt_password */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_password">パスワード</label>
            <input
              id="txt_password"
              name="txt_password"
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="8〜32文字、英字・数字混在"
            />
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          {/* 3: txt_re_password */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_re_password">パスワード（確認）</label>
            <input
              id="txt_re_password"
              name="txt_re_password"
              type="password"
              className="form-input"
              value={rePassword}
              onChange={e => setRePassword(e.target.value)}
              placeholder="パスワードを再入力"
            />
            {errors.rePassword && <p className="form-error">{errors.rePassword}</p>}
          </div>

          {/* 4: btn_submit_register */}
          <button
            id="btn_submit_register"
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 'var(--space-md)', padding: '12px' }}
            disabled={!isValid || isLoading}
          >
            {isLoading ? '登録中...' : '登録を完了する'}
          </button>
        </form>
      </div>
    </div>
  );
}
