'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Kukai, Haiku, Selection, Sen, User } from '@/types/kukai';
import * as storage from '@/lib/storage';
import { AI_PROFILES, generateAIHaiku, generateAISenpyou } from '@/data/aiPoets';
import ConfirmModal from '@/components/ConfirmModal';
import styles from './page.module.css';

export default function KukaiDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const id = params.id as string;

  const [kukai, setKukai] = useState<Kukai | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [newHaikuText, setNewHaikuText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 選句中のフォーム状態
  // key: sen.id, value: { haikuId: string, comment: string }
  const [selectionsForm, setSelectionsForm] = useState<Record<string, { haikuId: string; comment: string }>>({});

  // レスポンシブ幅検知
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // データロード
  const loadKukai = () => {
    const data = storage.getKukaiById(id);
    if (data) {
      setKukai(data);
      // 選句フォームの初期化
      if (data.phase === 'SENKU' && currentUser) {
        const initialForm: Record<string, { haikuId: string; comment: string }> = {};
        data.sen.forEach(s => {
          // 既存の投票データがあれば入れる
          const existing = data.selections.find(
            sel => sel.selectorId === currentUser.id && sel.senId === s.id
          );
          initialForm[s.id] = {
            haikuId: existing?.haikuId ?? '',
            comment: existing?.comment ?? '',
          };
        });
        setSelectionsForm(initialForm);
      }
    }
  };

  useEffect(() => {
    loadKukai();
  }, [id, currentUser]);

  if (!kukai) {
    return (
      <div className="page-wrapper page-center">
        <div className="card text-center" style={{ maxWidth: 480 }}>
          <h2>句会が見つかりません</h2>
          <p className="text-muted" style={{ margin: 'var(--space-md) 0' }}>
            お探しの句会は存在しないか、削除された可能性があります。
          </p>
          <Link href="/kukai" className="btn btn-secondary">
            句会一覧へ戻る
          </Link>
        </div>
      </div>
    );
  }

  const isHost = currentUser && currentUser.id === kukai.hostId;
  const alreadyJoined = currentUser && kukai.participants.includes(currentUser.id);

  // ユーザー名表示用ヘルパー
  const getUserName = (userId: string) => {
    const ai = AI_PROFILES.find(p => p.id === userId);
    if (ai) return `${ai.avatar} ${ai.name} (AI)`;
    const u = storage.getUserById(userId);
    return u ? u.username : '匿名ユーザー';
  };

  // 1. フェーズ変更（主催者権限）
  const handleNextPhase = (nextPhase: 'TOUKU' | 'SENKU' | 'KEKKA') => {
    let updatedHaikus = [...kukai.haikus];
    if (nextPhase === 'SENKU') {
      // 投句締め切り時、清記番号（シャッフル）を割り振る
      updatedHaikus = updatedHaikus.map((h, i) => ({
        ...h,
        order: h.order || i + 1,
      }));
      // ランダムシャッフル
      updatedHaikus.sort(() => Math.random() - 0.5);
      updatedHaikus = updatedHaikus.map((h, i) => ({
        ...h,
        order: i + 1,
      }));
    }

    const updated = {
      ...kukai,
      phase: nextPhase,
      haikus: updatedHaikus,
    };
    storage.updateKukai(updated);
    showToast(`フェーズを「${nextPhase === 'SENKU' ? '選句中' : '結果発表中'}」に進めました`, 'success');
    loadKukai();
  };

  // 2. AI投句者のシミュレーション
  const handleSimulateAISubmissions = () => {
    if (!currentUser) return;
    setIsLoading(true);

    // まだ参加していないAIを追加
    const updatedParticipants = [...kukai.participants];
    AI_PROFILES.forEach(p => {
      if (!updatedParticipants.includes(p.id)) {
        updatedParticipants.push(p.id);
      }
    });

    // 各AIの俳句を生成
    const updatedHaikus = [...kukai.haikus];
    const usedTexts = new Set(updatedHaikus.map(h => h.text));

    AI_PROFILES.forEach(p => {
      // すでにそのAIが投句している数を確認
      const currentCount = updatedHaikus.filter(h => h.authorId === p.id).length;
      const targetCount = kukai.toukuLimit;

      for (let i = currentCount; i < targetCount; i++) {
        const text = generateAIHaiku(p.id, kukai.name, usedTexts);
        usedTexts.add(text);
        updatedHaikus.push({
          id: storage.generateId(),
          authorId: p.id,
          text,
          order: 0,
          isConfirmed: true,
        });
      }
    });

    const updated = {
      ...kukai,
      participants: updatedParticipants,
      haikus: updatedHaikus,
    };
    storage.updateKukai(updated);
    showToast('AI投句者のシミュレーションを完了しました', 'success');
    setIsLoading(false);
    loadKukai();
  };

  // 3. AI選句者のシミュレーション
  const handleSimulateAISelections = () => {
    if (kukai.haikus.length === 0) {
      showToast('俳句が投稿されていません。先に投句をシミュレートしてください。', 'error');
      return;
    }
    setIsLoading(true);

    const updatedSelections = [...kukai.selections];

    // AI詩人ごとに選句を生成
    AI_PROFILES.forEach(p => {
      // このAIがすでに選句しているか
      const alreadyVoted = updatedSelections.some(s => s.selectorId === p.id);
      if (alreadyVoted) return;

      // 自分が作った句以外の俳句リスト
      const otherHaikus = kukai.haikus.filter(h => h.authorId !== p.id);
      if (otherHaikus.length === 0) return;

      // 選設定に沿って投票
      kukai.sen.forEach(senSetting => {
        // 残りからランダムで選ぶ
        const randomHaiku = otherHaikus[Math.floor(Math.random() * otherHaikus.length)];
        if (!randomHaiku) return;

        const isTokusen = senSetting.name.includes('特');
        const comment = generateAISenpyou(p.id, isTokusen ? 'TOKUSEN' : 'NAISEN');

        updatedSelections.push({
          id: storage.generateId(),
          selectorId: p.id,
          haikuId: randomHaiku.id,
          senId: senSetting.id,
          senName: senSetting.name,
          score: senSetting.score,
          comment,
          isConfirmed: true,
        });
      });
    });

    const updated = {
      ...kukai,
      selections: updatedSelections,
    };
    storage.updateKukai(updated);
    showToast('AI選句者のシミュレーションを完了しました', 'success');
    setIsLoading(false);
    loadKukai();
  };

  // ユーザー自身の投句処理
  const handleAddHaiku = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const cleanText = newHaikuText.trim();
    if (!cleanText) return;

    const userHaikus = kukai.haikus.filter(h => h.authorId === currentUser.id);
    if (userHaikus.length >= kukai.toukuLimit) {
      showToast(`投句制限数（最大 ${kukai.toukuLimit} 句）に達しています`, 'error');
      return;
    }

    const newHaiku: Haiku = {
      id: storage.generateId(),
      authorId: currentUser.id,
      text: cleanText,
      order: 0,
      isConfirmed: true,
    };

    const updated = {
      ...kukai,
      haikus: [...kukai.haikus, newHaiku],
    };
    storage.updateKukai(updated);
    showToast('俳句を投稿しました', 'success');
    setNewHaikuText('');
    loadKukai();
  };

  // ユーザー自身の投句削除
  const handleDeleteHaiku = (haikuId: string) => {
    const updated = {
      ...kukai,
      haikus: kukai.haikus.filter(h => h.id !== haikuId),
    };
    storage.updateKukai(updated);
    showToast('俳句を削除しました', 'info');
    loadKukai();
  };

  // ユーザー選句の選択処理
  const handleSelectHaikuForCategory = (senId: string, haikuId: string) => {
    setSelectionsForm(prev => ({
      ...prev,
      [senId]: {
        ...prev[senId],
        haikuId,
      },
    }));
  };

  const handleCommentChangeForCategory = (senId: string, comment: string) => {
    setSelectionsForm(prev => ({
      ...prev,
      [senId]: {
        ...prev[senId],
        comment,
      },
    }));
  };

  // ユーザーの選句の保存・確定
  const handleSubmitSelections = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    // バリデーション：すべて選択されているか
    const missing = kukai.sen.filter(s => !selectionsForm[s.id]?.haikuId);
    if (missing.length > 0) {
      showToast(`すべての「選」を選択してください（未選択: ${missing.map(m => m.name).join(', ')}）`, 'error');
      return;
    }

    // 重複チェック
    const selectedIds = Object.values(selectionsForm).map(f => f.haikuId);
    const duplicates = selectedIds.filter((item, index) => selectedIds.indexOf(item) !== index);
    if (duplicates.length > 0) {
      showToast('同じ俳句を複数の「選」に選ぶことはできません', 'error');
      return;
    }

    // 既存の自身の選択データを消して新しいものを追加
    const otherSelections = kukai.selections.filter(s => s.selectorId !== currentUser.id);
    const newSelections: Selection[] = kukai.sen.map(s => {
      const formValue = selectionsForm[s.id];
      return {
        id: storage.generateId(),
        selectorId: currentUser.id,
        haikuId: formValue.haikuId,
        senId: s.id,
        senName: s.name,
        score: s.score,
        comment: formValue.comment,
        isConfirmed: true,
      };
    });

    const updated = {
      ...kukai,
      selections: [...otherSelections, ...newSelections],
    };
    storage.updateKukai(updated);
    showToast('選句を確定保存しました！', 'success');
    loadKukai();
  };

  // 結果計算用ロジック
  const getRankings = () => {
    const rankings = kukai.haikus.map(h => {
      const votes = kukai.selections.filter(s => s.haikuId === h.id);
      const totalPoints = votes.reduce((acc, v) => acc + v.score, 0);

      const selectionDetails = votes.map(v => ({
        selectorName: getUserName(v.selectorId),
        senName: v.senName,
        score: v.score,
        comment: v.comment,
      }));

      return {
        haiku: h,
        totalPoints,
        selectionDetails,
        authorName: getUserName(h.authorId),
      };
    });

    // 得点順、同点の場合は清記番号順に並べる
    return rankings.sort((a, b) => b.totalPoints - a.totalPoints || a.haiku.order - b.haiku.order);
  };

  const rankings = getRankings();
  const myHaikus = currentUser ? kukai.haikus.filter(h => h.authorId === currentUser.id) : [];

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* ページタイトル & 招待コード */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <h1>{kukai.name}</h1>
              <span className={`badge ${
                kukai.phase === 'TOUKU' ? 'badge-touku' :
                kukai.phase === 'SENKU' ? 'badge-senku' :
                kukai.phase === 'KEKKA' ? 'badge-kekka' : 'badge-cancelled'
              }`}>
                {kukai.phase === 'TOUKU' ? '投句中' :
                 kukai.phase === 'SENKU' ? '選句中' :
                 kukai.phase === 'KEKKA' ? '結果発表中' : '中止'}
              </span>
            </div>
            <p className="text-muted" style={{ marginTop: 'var(--space-xs)' }}>{kukai.detail}</p>
          </div>

          <div className="card card-sm" style={{ background: 'var(--color-washi-dark)', border: 'none', padding: 'var(--space-sm) var(--space-md)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-light)' }}>招待コード</span>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-crimson)', letterSpacing: '0.1em' }}>
              {kukai.inviteCode}
            </div>
          </div>
        </div>

        {/* 主催者用シミュレーター・コントロールパネル */}
        {isHost && (
          <div className={styles.adminPanel}>
            <div className={styles.adminTitle}>
              🛠️ 主催者コントロール（動作検証・画面確認用）
            </div>
            <p className="text-sm text-muted">
              モックシステム上で画面の切り替えや、AIを使用した擬似的な投句・投票データの生成が行えます。
            </p>

            <div className={styles.adminActions}>
              {/* フェーズ進行ボタン */}
              {kukai.phase === 'TOUKU' && (
                <button className="btn btn-secondary btn-sm" onClick={() => handleNextPhase('SENKU')}>
                  👉 選句フェーズへ進む
                </button>
              )}
              {kukai.phase === 'SENKU' && (
                <button className="btn className btn-secondary btn-sm" onClick={() => handleNextPhase('KEKKA')}>
                  👉 結果発表フェーズへ進む
                </button>
              )}
              {kukai.phase === 'KEKKA' && (
                <button className="btn btn-ghost btn-sm" onClick={() => handleNextPhase('TOUKU')}>
                  🔄 投句中フェーズに戻す
                </button>
              )}

              {/* モックデータシミュレータボタン */}
              {kukai.phase === 'TOUKU' && (
                <button className="btn btn-gold btn-sm" onClick={handleSimulateAISubmissions} disabled={isLoading}>
                  🤖 AI投句者をシミュレート（全員分の俳句を自動生成）
                </button>
              )}
              {kukai.phase === 'SENKU' && (
                <button className="btn btn-gold btn-sm" onClick={handleSimulateAISelections} disabled={isLoading}>
                  🤖 AI選句者をシミュレート（全員分の投票・選評を自動生成）
                </button>
              )}

              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  if (confirm('ローカルの全モックデータを初期設定にリセットしますか？（増量された俳句データがロードされます）')) {
                    localStorage.removeItem('kukai_initialized');
                    localStorage.removeItem('kukai_list');
                    localStorage.removeItem('kukai_users');
                    localStorage.removeItem('kukai_current_user_id');
                    storage.initializeMockData();
                    showToast('データベースを再初期化しました。1秒後にページをリロードします。', 'success');
                    setTimeout(() => window.location.reload(), 1000);
                  }
                }}
                style={{ color: 'var(--color-crimson)', borderColor: 'var(--color-crimson)', borderWidth: '1px', borderStyle: 'solid' }}
              >
                🔄 モックDB再初期化（データ増量版ロード）
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 投句中 (TOUKU) フェーズ */}
        {/* ========================================================================= */}
        {kukai.phase === 'TOUKU' && (
          <div className={isMobile ? '' : styles.splitLayout}>
            {/* 左側：句会基本情報 */}
            <div className={isMobile ? 'flex-col gap-md' : styles.leftCol}>
              <div className="card card-sm">
                <h3 className="ballotHeader">句会の設定</h3>
                <div className="flex-col gap-sm" style={{ fontSize: '0.9rem' }}>
                  <div><strong>投句制限:</strong> 1人最大 {kukai.toukuLimit} 句</div>
                  <div>
                    <strong>投句締切:</strong>{' '}
                    {kukai.toukuDeadline ? new Date(kukai.toukuDeadline).toLocaleString() : '未設定（手動）'}
                  </div>
                  <div><strong>参加状況:</strong> {kukai.participants.length} 人参加中</div>
                </div>
              </div>

              <div className="card card-sm">
                <h3 className="ballotHeader">参加者一覧 ({kukai.participants.length}名)</h3>
                <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem' }}>
                  {kukai.participants.map(p => {
                    const submissionCount = kukai.haikus.filter(h => h.authorId === p).length;
                    return (
                      <li key={p} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-washi-deeper)' }}>
                        <span>{getUserName(p)}</span>
                        <span className="text-muted">{submissionCount} / {kukai.toukuLimit} 句</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* 右側：投句アクションフォーム */}
            <div className={isMobile ? 'flex-col gap-md' : styles.rightCol} style={{ marginTop: isMobile ? 'var(--space-md)' : 0 }}>
              <div className="card">
                <h2>俳句を投句する</h2>
                <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                  兼題（テーマ）に合わせたあなたの一句を入力して投稿してください。五七五の区切りにはスペースを入れてください。
                </p>

                {myHaikus.length >= kukai.toukuLimit ? (
                  <div className="card card-sm" style={{ background: 'var(--color-success-pale)', border: '1px solid var(--color-success)', color: 'var(--color-success)' }}>
                    ✅ 投句上限数（{kukai.toukuLimit}句）の投稿を完了しました。選句開始までお待ちください。
                  </div>
                ) : (
                  <form onSubmit={handleAddHaiku} className="flex-col gap-md">
                    <div className="form-group">
                      <label className="form-label required" htmlFor="txt_new_haiku">俳句本文</label>
                      <input
                        id="txt_new_haiku"
                        type="text"
                        className="form-input"
                        placeholder="例：古池や　蛙飛び込む　水の音"
                        value={newHaikuText}
                        onChange={e => setNewHaikuText(e.target.value)}
                        required
                        disabled={!alreadyJoined}
                      />
                      {!alreadyJoined && (
                        <p className="form-hint" style={{ color: 'var(--color-crimson)' }}>
                          ※句会に参加していないため、投句する前に句会一覧から「参加」を完了してください。
                        </p>
                      )}
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={!alreadyJoined}>
                      俳句を提出する
                    </button>
                  </form>
                )}
              </div>

              {/* 自分の投稿した句 */}
              <div className="card">
                <h2>あなたの投稿した俳句 ({myHaikus.length} / {kukai.toukuLimit}句)</h2>
                {myHaikus.length === 0 ? (
                  <p className="text-muted text-sm">まだ投稿した俳句はありません。</p>
                ) : (
                  <div className="flex-col gap-md" style={{ marginTop: 'var(--space-md)' }}>
                    {myHaikus.map((h, i) => (
                      <div key={h.id} className="flex items-center justify-between" style={{ background: 'var(--color-washi)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--color-crimson)' }}>
                        <div className={styles.haikuCardHorizontal}>
                          {h.text}
                        </div>
                        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-crimson)' }} onClick={() => handleDeleteHaiku(h.id)}>
                          削除
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 選句中 (SENKU) フェーズ */}
        {/* ========================================================================= */}
        {kukai.phase === 'SENKU' && (
          <div className={isMobile ? '' : styles.splitLayout}>
            {/* 左側：投票用紙（常に固定または上部） */}
            <div className={isMobile ? 'flex-col gap-md' : styles.leftCol}>
              <div className="card card-sm">
                <h3 className="ballotHeader">選句の締切</h3>
                <p className="text-sm text-muted">
                  <strong>選句締切:</strong>{' '}
                  {kukai.senkuDeadline ? new Date(kukai.senkuDeadline).toLocaleString() : '未設定（手動）'}
                </p>
              </div>

              <div className="card">
                <h2 style={{ fontSize: '1.2rem', marginBottom: 'var(--space-md)' }}>選句投票シート</h2>
                <form onSubmit={handleSubmitSelections} className="flex-col gap-md">
                  {kukai.sen.map(s => {
                    const currentSelection = selectionsForm[s.id] || { haikuId: '', comment: '' };
                    return (
                      <div key={s.id} className={styles.ballotItem}>
                        <label className={styles.ballotItemLabel}>
                          {s.name} (配点: {s.score}点)
                        </label>
                        <select
                          className="form-select"
                          value={currentSelection.haikuId}
                          onChange={e => handleSelectHaikuForCategory(s.id, e.target.value)}
                          required
                          style={{ marginBottom: 'var(--space-xs)' }}
                        >
                          <option value="">-- 清記番号を選択 --</option>
                          {kukai.haikus.map(h => (
                            <option key={h.id} value={h.id}>
                              清記 #{h.order} (本文の一部: {h.text.substring(0, 8)}...)
                            </option>
                          ))}
                        </select>
                        <textarea
                          className="form-textarea"
                          rows={2}
                          placeholder={`${s.name}の選評を入力（任意）`}
                          value={currentSelection.comment}
                          onChange={e => handleCommentChangeForCategory(s.id, e.target.value)}
                          style={{ fontSize: '0.85rem' }}
                        />
                      </div>
                    );
                  })}

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    選句内容を確定する
                  </button>
                </form>
              </div>
            </div>

            {/* 右側：清記リスト（作者を隠した清記された俳句一覧） */}
            <div className={isMobile ? 'flex-col gap-md' : styles.rightCol} style={{ marginTop: isMobile ? 'var(--space-md)' : 0 }}>
              <div className="card">
                <h2>清記（せいき）一覧</h2>
                <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                  作者を伏せた状態で、今回の句会に提出されたすべての俳句が表示されています。
                  じっくりと読み解き、心に響いた一句を左の投票シートに入力してください。
                </p>

                {/* PCの場合：縦書きカードを右から左に並べる横スクロール表示 */}
                {!isMobile ? (
                  <div className={styles.verticalHaikuWrapper}>
                    {kukai.haikus
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map(h => (
                        <div key={h.id} className={styles.verticalHaikuContainer}>
                          <div className={styles.haikuCardVertical}>
                            {h.text}
                          </div>
                          <div className="text-center" style={{ fontSize: '0.95rem', fontWeight: 'bold', fontFamily: 'var(--font-serif)' }}>
                            清記 #{h.order}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  /* モバイルの場合：シンプルな横書きリスト */
                  <div className="flex-col gap-md">
                    {kukai.haikus
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map(h => (
                        <div key={h.id} className="card card-sm flex-col gap-sm" style={{ borderLeft: '4px solid var(--color-crimson)' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--color-crimson)' }}>
                            清記 #{h.order}
                          </span>
                          <div className={styles.haikuCardHorizontal}>
                            {h.text}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 結果発表 (KEKKA) フェーズ */}
        {/* ========================================================================= */}
        {kukai.phase === 'KEKKA' && (
          <div className={isMobile ? '' : styles.splitLayout}>
            {/* 左側：PCでのみ表示する上位3句の縦書きスポットライト（秀句） */}
            {!isMobile && (
              <div className={styles.leftCol} style={{ width: '420px', flex: '0 0 420px' }}>
                <div className="card">
                  <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-md)', textAlign: 'center', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
                    🏆 秀句選（上位三句）
                  </h2>
                  <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center', minHeight: '520px' }}>
                    {rankings.slice(0, 3).map((r, index) => (
                      <div key={r.haiku.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                        <span style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1rem',
                          fontWeight: 'bold',
                          color: index === 0 ? 'var(--color-gold)' : index === 1 ? 'var(--color-indigo)' : 'var(--color-crimson)',
                          marginBottom: 'var(--space-sm)'
                        }}>
                          {index + 1}位 ({r.totalPoints}点)
                        </span>
                        <div className={styles.haikuCardVertical} style={{
                          fontSize: index === 0 ? '1.4rem' : '1.2rem',
                          border: index === 0 ? '2px solid var(--color-gold)' : '1px solid var(--color-washi-deeper)',
                          background: index === 0 ? 'var(--color-gold-pale)' : '#fff'
                        }}>
                          {r.haiku.text}
                        </div>
                        <span style={{ fontSize: '0.8rem', marginTop: 'var(--space-sm)', writingMode: 'vertical-rl', letterSpacing: '0.1em' }} className="text-muted">
                          {r.authorName}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 右側（モバイルの場合は全体）：全句の得点・選評・結果リスト */}
            <div className={isMobile ? 'flex-col gap-md' : styles.rightCol}>
              <div className="card">
                <h2>句会結果発表</h2>
                <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                  今回の句会の最終結果です。得点順に並んでいます。
                </p>

                <div className={styles.leaderboardGrid}>
                  {rankings.map((r, i) => (
                    <div key={r.haiku.id} className={styles.leaderboardRow}>
                      {/* 順位バッジ */}
                      <div className={styles.rankBadge}>
                        {i + 1}位
                      </div>

                      {/* 俳句と作者 */}
                      <div className={styles.haikuTextCol}>
                        <div className={styles.haikuCardHorizontal}>
                          {r.haiku.text}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-ink-mid)', display: 'flex', gap: 'var(--space-md)' }}>
                          <span><strong>作者:</strong> {r.authorName}</span>
                          <span className="text-muted">（清記 #{r.haiku.order}）</span>
                        </div>

                        {/* 選評コメント一覧 */}
                        {r.selectionDetails.length > 0 && (
                          <div className={styles.commentList}>
                            <strong style={{ fontSize: '0.8rem', color: 'var(--color-ink-light)' }}>選評コメント：</strong>
                            {r.selectionDetails.map((det, idx) => (
                              <div key={idx} className={styles.commentBubble}>
                                <div className={styles.commentAuthor}>
                                  {det.selectorName} ({det.senName})
                                </div>
                                <div style={{ color: 'var(--color-ink-mid)' }}>
                                  {det.comment || '（選評なし）'}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 得点内訳 */}
                      <div className={styles.haikuDetailsCol}>
                        <div style={{ fontSize: '1.8rem', fontFamily: 'var(--font-serif)', color: 'var(--color-crimson)', fontWeight: 'bold' }}>
                          {r.totalPoints} <span style={{ fontSize: '0.9rem' }}>点</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', marginTop: 'var(--space-xs)' }}>
                          投票数: {r.selectionDetails.length}票
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
