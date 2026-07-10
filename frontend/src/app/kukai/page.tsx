'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Kukai } from '@/types/kukai';
import * as storage from '@/lib/storage';
import ConfirmModal from '@/components/ConfirmModal';

function formatDeadline(iso?: string): string {
  if (!iso) return '締切未設定（手動）';
  return new Date(iso).toLocaleString('ja-JP', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// 句会一覧画面（2.13）
export default function KukaiListPage() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [kukais, setKukais] = useState<Kukai[]>([]);
  const [searchWord, setSearchWord] = useState('');
  const [filtered, setFiltered] = useState<Kukai[]>([]);
  const [joinTarget, setJoinTarget] = useState<Kukai | null>(null);

  const loadKukais = () => {
    const all = storage.getKukais();
    const pub = all.filter(k => k.isPublic && !k.isClosed && k.phase !== 'CANCELLED');
    setKukais(pub);
    setFiltered(pub);
  };

  useEffect(() => { loadKukais(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchWord.trim().toLowerCase();
    if (!q) { setFiltered(kukais); return; }
    setFiltered(kukais.filter(k => {
      const host = storage.getUserById(k.hostId);
      return (
        k.name.toLowerCase().includes(q) ||
        k.detail.toLowerCase().includes(q) ||
        (host?.username ?? '').toLowerCase().includes(q)
      );
    }));
  };

  const handleJoin = (kukai: Kukai) => {
    if (!currentUser) { router.push('/login'); return; }
    setJoinTarget(kukai);
  };

  const confirmJoin = () => {
    if (!currentUser || !joinTarget) return;
    if (!joinTarget.participants.includes(currentUser.id)) {
      const updated = { ...joinTarget, participants: [...joinTarget.participants, currentUser.id] };
      storage.updateKukai(updated);
      showToast(`「${joinTarget.name}」に参加しました`, 'success');
      loadKukais();
    }
    setJoinTarget(null);
    router.push(`/kukai/${joinTarget.id}`);
  };

  const phaseLabel: Record<string, string> = {
    TOUKU: '投句中', SENKU: '選句中', KEKKA: '結果発表中',
  };
  const phaseBadge: Record<string, string> = {
    TOUKU: 'badge-touku', SENKU: 'badge-senku', KEKKA: 'badge-kekka',
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>句会一覧</h1>
          <p>参加可能な公開句会を検索・参加できます</p>
        </div>

        {/* 検索エリア */}
        <form onSubmit={handleSearch} style={{ marginBottom: 'var(--space-xl)', display: 'flex', gap: 'var(--space-sm)' }}>
          {/* 1: txt_search_kukai */}
          <input
            id="txt_search_kukai"
            name="txt_search_kukai"
            type="text"
            className="form-input"
            value={searchWord}
            onChange={e => setSearchWord(e.target.value)}
            placeholder="句会名、詳細、作成者名で検索..."
            style={{ flex: 1 }}
          />
          {/* 2: btn_search_kukai */}
          <button id="btn_search_kukai" type="submit" className="btn btn-secondary">
            検索する
          </button>
        </form>

        {currentUser && (
          <div style={{ marginBottom: 'var(--space-lg)', textAlign: 'right' }}>
            <a href="/kukai/new" className="btn btn-primary btn-sm">＋ 句会を作成する</a>
          </div>
        )}

        {/* 3: lst_public_kukai */}
        <div id="lst_public_kukai" className="flex-col gap-md">
          {filtered.length === 0 ? (
            <div className="card text-center" style={{ color: 'var(--color-ink-muted)', padding: 'var(--space-2xl)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 'var(--space-sm)' }}>🔍</div>
              <p>公開中の句会が見つかりません</p>
            </div>
          ) : filtered.map(k => {
            const host = storage.getUserById(k.hostId);
            const alreadyJoined = currentUser && k.participants.includes(currentUser.id);
            return (
              <div key={k.id} className="card card-sm" style={{ borderLeft: '4px solid var(--color-crimson)' }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-sm)' }}>
                  <div>
                    <div className="flex items-center gap-sm">
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>{k.name}</h3>
                      <span className={`badge ${phaseBadge[k.phase] ?? 'badge-kekka'}`}>
                        {phaseLabel[k.phase] ?? k.phase}
                      </span>
                    </div>
                    <p className="text-sm text-muted" style={{ marginTop: 2 }}>
                      主催: {host?.username ?? '不明'} ／ 投句締切: {formatDeadline(k.toukuDeadline)}
                    </p>
                  </div>
                  {alreadyJoined ? (
                    <button className="btn btn-ghost btn-sm" onClick={() => router.push(`/kukai/${k.id}`)}>
                      句会を見る
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleJoin(k)}>
                      参加する
                    </button>
                  )}
                </div>
                {k.detail && (
                  <p className="text-sm text-muted" style={{ lineHeight: 1.7 }}>{k.detail}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {joinTarget && (
        <ConfirmModal
          title="句会への参加確認"
          message={`「${joinTarget.name}」に参加しますか？`}
          confirmLabel="参加する"
          onConfirm={confirmJoin}
          onCancel={() => setJoinTarget(null)}
        />
      )}
    </div>
  );
}
