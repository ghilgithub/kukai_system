'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MyPageTab, Kukai } from '@/types/kukai';
import * as storage from '@/lib/storage';

function formatDeadline(iso?: string): string {
  if (!iso) return '締切未設定';
  return new Date(iso).toLocaleString('ja-JP', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function KukaiCard({
  kukai,
  deadlineLabel,
  deadlineValue,
  btnId,
  labelNameId,
  labelDeadlineId,
}: {
  kukai: Kukai;
  deadlineLabel: string;
  deadlineValue?: string;
  btnId: string;
  labelNameId: string;
  labelDeadlineId: string;
}) {
  const router = useRouter();
  const phaseBadge: Record<string, string> = {
    TOUKU: 'badge-touku', SENKU: 'badge-senku', KEKKA: 'badge-kekka', CANCELLED: 'badge-cancelled',
  };
  const phaseLabel: Record<string, string> = {
    TOUKU: '投句中', SENKU: '選句中', KEKKA: '結果', CANCELLED: '中止',
  };

  return (
    <button
      id={btnId}
      className="kukai-card"
      onClick={() => router.push(`/kukai/${kukai.id}`)}
    >
      <div className="flex items-center justify-between gap-sm">
        <span id={labelNameId} className="kukai-card-title">{kukai.name}</span>
        <span className={`badge ${phaseBadge[kukai.phase]}`}>{phaseLabel[kukai.phase]}</span>
      </div>
      <span id={labelDeadlineId} className="kukai-card-meta">
        {deadlineLabel}: {formatDeadline(deadlineValue)}
      </span>
    </button>
  );
}

// マイページ画面（2.6）
export default function MyPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyPageTab>('TOUKU');
  const [kukais, setKukais] = useState<Kukai[]>([]);

  useEffect(() => {
    if (!currentUser) { router.push('/login'); return; }
    const all = storage.getKukais();
    setKukais(all.filter(k => k.participants.includes(currentUser.id) && k.phase !== 'CANCELLED'));
  }, [currentUser, router]);

  if (!currentUser) return null;

  const toukuKukais = kukais.filter(k => k.phase === 'TOUKU');
  const senkuKukais = kukais.filter(k => k.phase === 'SENKU');
  const kekkaKukais = kukais.filter(k => k.phase === 'KEKKA');

  const EmptyState = ({ text }: { text: string }) => (
    <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--color-ink-muted)' }}>
      <div style={{ fontSize: '2rem', marginBottom: 'var(--space-sm)' }}>📭</div>
      <p className="text-sm">{text}</p>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* ページヘッダー */}
        <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-xl)' }}>
          <div>
            {/* 1: lbl_username */}
            <h1 id="lbl_username" style={{ fontSize: '1.5rem' }}>{currentUser.username}</h1>
            <p className="text-muted text-sm">{currentUser.email}</p>
          </div>
          <div className="flex gap-sm">
            {/* 2: btn_userinfo_change */}
            <Link id="btn_userinfo_change" href="/mypage/edit" className="btn btn-ghost btn-sm">
              ユーザ情報を変更する
            </Link>
            <Link href="/kukai/new" className="btn btn-primary btn-sm">
              句会を作成
            </Link>
          </div>
        </div>

        <div className="card">
          {/* タブ */}
          <div className="tabs">
            {/* 3: tab_touku */}
            <button
              id="tab_touku"
              className={`tab-btn ${activeTab === 'TOUKU' ? 'active' : ''}`}
              onClick={() => setActiveTab('TOUKU')}
            >
              投句（進行中）
              {toukuKukais.length > 0 && (
                <span className="badge badge-touku" style={{ marginLeft: 6, fontSize: '0.7rem' }}>
                  {toukuKukais.length}
                </span>
              )}
            </button>
            {/* 4: tab_senku */}
            <button
              id="tab_senku"
              className={`tab-btn ${activeTab === 'SENKU' ? 'active' : ''}`}
              onClick={() => setActiveTab('SENKU')}
            >
              選句（進行中）
              {senkuKukais.length > 0 && (
                <span className="badge badge-senku" style={{ marginLeft: 6, fontSize: '0.7rem' }}>
                  {senkuKukais.length}
                </span>
              )}
            </button>
            {/* 5: lst_kekka（タブとして） */}
            <button
              id="lst_kekka"
              className={`tab-btn ${activeTab === 'KEKKA' ? 'active' : ''}`}
              onClick={() => setActiveTab('KEKKA')}
            >
              結果（終了）
              {kekkaKukais.length > 0 && (
                <span className="badge badge-kekka" style={{ marginLeft: 6, fontSize: '0.7rem' }}>
                  {kekkaKukais.length}
                </span>
              )}
            </button>
          </div>

          {/* 投句エリア */}
          {activeTab === 'TOUKU' && (
            <div id="div_touku_area" className="flex-col gap-sm">
              {toukuKukais.length === 0
                ? <EmptyState text="投句フェーズの句会はありません" />
                : toukuKukais.map(k => (
                  <KukaiCard
                    key={k.id}
                    kukai={k}
                    deadlineLabel="投句締切"
                    deadlineValue={k.toukuDeadline}
                    btnId="btn_touku_kukai_item"
                    labelNameId="lbl_touku_kukai_name"
                    labelDeadlineId="lbl_touku_kukai_deadline"
                  />
                ))
              }
            </div>
          )}

          {/* 選句エリア */}
          {activeTab === 'SENKU' && (
            <div id="div_senku_area" className="flex-col gap-sm">
              {senkuKukais.length === 0
                ? <EmptyState text="選句フェーズの句会はありません" />
                : senkuKukais.map(k => (
                  <KukaiCard
                    key={k.id}
                    kukai={k}
                    deadlineLabel="選句締切"
                    deadlineValue={k.senkuDeadline}
                    btnId="btn_senku_kukai_item"
                    labelNameId="lbl_senku_kukai_name"
                    labelDeadlineId="lbl_senku_kukai_deadline"
                  />
                ))
              }
            </div>
          )}

          {/* 結果エリア */}
          {activeTab === 'KEKKA' && (
            <div id="div_kekka_area" className="flex-col gap-sm">
              {kekkaKukais.length === 0
                ? <EmptyState text="結果が出た句会はありません" />
                : kekkaKukais.map(k => (
                  <KukaiCard
                    key={k.id}
                    kukai={k}
                    deadlineLabel="選句締切（終了）"
                    deadlineValue={k.senkuDeadline}
                    btnId="btn_kekka_kukai_item"
                    labelNameId="lbl_kekka_kukai_name"
                    labelDeadlineId="lbl_kekka_kukai_deadline"
                  />
                ))
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
