'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

// 退会確認画面（2.15）
export default function WithdrawPage() {
  const { currentUser, deleteCurrentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) router.push('/login');
  }, [currentUser, router]);

  if (!currentUser) return null;

  const canSubmit = agreed && password.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const ok = deleteCurrentUser(password);
    setIsLoading(false);

    if (!ok) {
      setError('パスワードが正しくありません');
      return;
    }

    showToast('退会処理が完了しました', 'info');
    router.push('/');
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 540 }}>
        <div className="page-header">
          <h1 style={{ color: 'var(--color-crimson)' }}>退会確認</h1>
        </div>

        <div className="card animate-fade-in">
          {/* 1: lbl_withdraw_warning */}
          <div className="alert alert-error" id="lbl_withdraw_warning" style={{ marginBottom: 'var(--space-xl)' }}>
            <strong>⚠ 退会後の注意事項</strong><br /><br />
            退会すると以下の情報が失われます：<br />
            ・過去に投句した作品の作者名が消去され、復元できなくなります<br />
            ・参加していた句会への参加履歴が削除されます<br />
            ・この操作は取り消すことができません
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {error && <div className="alert alert-error">{error}</div>}

            {/* 2: txt_withdraw_confirm_pw */}
            <div className="form-group">
              <label className="form-label required" htmlFor="txt_withdraw_confirm_pw">
                現在のパスワード（確認）
              </label>
              <input
                id="txt_withdraw_confirm_pw"
                name="txt_withdraw_confirm_pw"
                type="password"
                className="form-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="パスワードを入力"
              />
            </div>

            {/* 3: chk_withdraw_agree */}
            <div className="form-group" style={{ marginBottom: 'var(--space-xl)' }}>
              <label className="checkbox-label">
                <input
                  id="chk_withdraw_agree"
                  name="chk_withdraw_agree"
                  type="checkbox"
                  checked={agreed}
                  onChange={e => setAgreed(e.target.checked)}
                />
                注意事項を理解し、退会に同意します
              </label>
            </div>

            <div className="flex gap-sm">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => router.push('/mypage/edit')}
              >
                キャンセル
              </button>
              {/* 4: btn_execute_withdraw */}
              <button
                id="btn_execute_withdraw"
                type="submit"
                className="btn btn-danger"
                disabled={!canSubmit || isLoading}
              >
                {isLoading ? '処理中...' : '退会を完了する'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
