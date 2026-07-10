'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import * as storage from '@/lib/storage';

// パスワードリセット（新パスワード入力）画面（2.12）
export default function PasswordResetConfirmPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    const pwRe = /^(?=.*[a-zA-Z])(?=.*\d).{8,32}$/;
    if (!newPassword) e.newPassword = 'パスワードを入力してください';
    else if (!pwRe.test(newPassword)) e.newPassword = '8〜32文字で、英字・数字を含めてください';

    if (!rePassword) e.rePassword = 'パスワード（確認）を入力してください';
    else if (newPassword !== rePassword) e.rePassword = 'パスワードが一致しません';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // モック: リセットトークンから対象ユーザを特定して更新
    const tokenData = storage.getResetToken();
    if (tokenData) {
      const user = storage.getUserByEmail(tokenData.email);
      if (user) {
        storage.updateUser({ ...user, password: newPassword });
      }
      storage.clearResetToken();
    }

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));
    setIsLoading(false);
    showToast('パスワードを変更しました', 'success');
    router.push('/login');
  };

  return (
    <div className="page-wrapper page-center">
      <div className="card animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-xl)' }}>
          <h1 style={{ fontSize: '1.3rem', marginBottom: 'var(--space-xs)' }}>新しいパスワードの設定</h1>
          <p className="text-muted text-sm">新しいパスワードを入力してください</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* 1: txt_reset_password */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_reset_password">新パスワード</label>
            <input
              id="txt_reset_password"
              name="txt_reset_password"
              type="password"
              className="form-input"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="8〜32文字、英字・数字混在"
            />
            {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
          </div>

          {/* 2: txt_reset_re_password */}
          <div className="form-group">
            <label className="form-label required" htmlFor="txt_reset_re_password">新パスワード（確認）</label>
            <input
              id="txt_reset_re_password"
              name="txt_reset_re_password"
              type="password"
              className="form-input"
              value={rePassword}
              onChange={e => setRePassword(e.target.value)}
              placeholder="パスワードを再入力"
            />
            {errors.rePassword && <p className="form-error">{errors.rePassword}</p>}
          </div>

          {/* 3: btn_execute_reset */}
          <button
            id="btn_execute_reset"
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 'var(--space-md)', padding: '12px' }}
            disabled={isLoading}
          >
            {isLoading ? '変更中...' : 'パスワードを変更する'}
          </button>
        </form>
      </div>
    </div>
  );
}
