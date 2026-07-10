import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '確認メール送信完了 | 句会システム' };

// 新規登録メール送信完了画面（2.3）
export default function RegisterSentPage() {
  return (
    <div className="page-wrapper page-center">
      <div className="card text-center animate-fade-in-up" style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>📧</div>
        <h1 style={{ fontSize: '1.4rem', marginBottom: 'var(--space-md)' }}>確認メールを送信しました</h1>

        {/* 1: lbl_sent_msg */}
        <p id="lbl_sent_msg" className="text-muted" style={{ marginBottom: 'var(--space-lg)', lineHeight: 1.9 }}>
          ご入力いただいたメールアドレスに登録用URLを送信しました。<br />
          メール内のリンクからアカウント情報の登録をお進めください。
        </p>

        <div className="alert alert-info" style={{ textAlign: 'left', marginBottom: 'var(--space-lg)' }}>
          <strong>⚠ モックシステムのご案内</strong><br />
          実際のメールは送信されません。下のリンクから直接アカウント情報の入力画面へ進んでください。
        </div>

        <Link href="/register/confirm" className="btn btn-primary btn-full" style={{ marginBottom: 'var(--space-md)' }}>
          アカウント情報を入力する（モック）
        </Link>

        {/* 2: lnk_back_top */}
        <Link id="lnk_back_top" href="/" className="text-sm text-muted">
          トップ画面へ戻る
        </Link>
      </div>
    </div>
  );
}
