import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '登録完了 | 句会システム' };

// 新規登録完了画面（2.5）
export default function RegisterCompletePage() {
  return (
    <div className="page-wrapper page-center">
      <div className="card text-center animate-fade-in-up" style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🎉</div>

        {/* 1: lbl_complete_msg */}
        <h1 id="lbl_complete_msg" style={{ fontSize: '1.5rem', marginBottom: 'var(--space-md)' }}>
          会員登録が完了しました
        </h1>
        <p className="text-muted" style={{ marginBottom: 'var(--space-xl)' }}>
          ようこそ、句会Webシステムへ。<br />
          さっそく句会を探したり、新しい句会を作成してみましょう。
        </p>

        {/* 2: btn_go_kukai_list */}
        <Link
          id="btn_go_kukai_list"
          href="/kukai"
          className="btn btn-primary btn-lg"
        >
          句会一覧へ進む
        </Link>
      </div>
    </div>
  );
}
