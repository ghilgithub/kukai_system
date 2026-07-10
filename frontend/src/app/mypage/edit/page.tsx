'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

// ユーザ情報変更画面（2.7）
export default function MyPageEditPage() {
  const { currentUser, updateCurrentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRePassword, setNewRePassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) { router.push('/login'); return; }
    setUsername(currentUser.username);
  }, [currentUser, router]);

  if (!currentUser) return null;

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!username.trim()) e.username = 'ユーザ名を入力してください';
    else if (username.length > 40) e.username = '40文字以内で入力してください';

    if (newPassword) {
      const pwRe = /^(?=.*[a-zA-Z])(?=.*\d).{8,32}$/;
      if (!pwRe.test(newPassword)) e.newPassword = '8〜32文字で、英字・数字を含めてください';
      if (newPassword !== newRePassword) e.newRePassword = '新しいパスワードが一致しません';
    } else if (newRePassword) {
      e.newPassword = 'パスワードを入力してください';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 300));

    const updated = {
      ...currentUser,
      username,
      password: newPassword ? newPassword : currentUser.password,
    };
    updateCurrentUser(updated);
    setIsLoading(false);
    showToast('変更を保存しました', 'success');
    router.push('/mypage');
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 540 }}>
        <div className="page-header">
          <h1>ユーザ情報変更</h1>
          <p>ユーザ名やパスワードを変更できます</p>
        </div>

        <div className="card animate-fade-in">
          <form onSubmit={handleSubmit} noValidate>
            {/* 1: txt_change_username */}
            <div className="form-group">
              <label className="form-label" htmlFor="txt_change_username">ユーザ名</label>
              <input
                id="txt_change_username"
                name="txt_change_username"
                type="text"
                className="form-input"
                value={username}
                onChange={e => setUsername(e.target.value)}
                maxLength={40}
              />
              {errors.username && <p className="form-error">{errors.username}</p>}
            </div>

            <hr className="divider" />
            <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-md)' }}>
              パスワードを変更する場合のみ入力してください
            </p>

            {/* 2: txt_new_password */}
            <div className="form-group">
              <label className="form-label" htmlFor="txt_new_password">新しいパスワード</label>
              <input
                id="txt_new_password"
                name="txt_new_password"
                type="password"
                className="form-input"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="変更しない場合は空欄"
              />
              {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
            </div>

            {/* 3: txt_new_re_password */}
            <div className="form-group">
              <label className="form-label" htmlFor="txt_new_re_password">新しいパスワード（確認）</label>
              <input
                id="txt_new_re_password"
                name="txt_new_re_password"
                type="password"
                className="form-input"
                value={newRePassword}
                onChange={e => setNewRePassword(e.target.value)}
                placeholder="変更しない場合は空欄"
              />
              {errors.newRePassword && <p className="form-error">{errors.newRePassword}</p>}
            </div>

            <div className="flex gap-sm" style={{ marginTop: 'var(--space-lg)' }}>
              {/* 5: btn_cancel_userinfo */}
              <button
                id="btn_cancel_userinfo"
                type="button"
                className="btn btn-ghost"
                onClick={() => router.push('/mypage')}
              >
                キャンセル
              </button>
              {/* 4: btn_save_userinfo */}
              <button
                id="btn_save_userinfo"
                type="submit"
                className="btn btn-primary"
                disabled={isLoading || !username.trim()}
              >
                {isLoading ? '保存中...' : '変更を保存する'}
              </button>
            </div>
          </form>

          <hr className="divider" style={{ marginTop: 'var(--space-xl)' }} />
          <div>
            <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-sm)' }}>
              アカウントの削除をご希望の場合：
            </p>
            <a href="/mypage/withdraw" className="text-sm" style={{ color: 'var(--color-crimson)' }}>
              退会する
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
