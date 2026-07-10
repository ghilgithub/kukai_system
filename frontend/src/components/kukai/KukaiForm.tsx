'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Kukai, Sen } from '@/types/kukai';
import * as storage from '@/lib/storage';
import ConfirmModal from '@/components/ConfirmModal';

const DEFAULT_SEN: Omit<Sen, 'id'>[] = [
  { name: '特選', limit: 1, score: 3 },
  { name: '並選', limit: 3, score: 1 },
];

function isoToDatetimeLocal(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function datetimeLocalToIso(v: string): string {
  return v ? new Date(v).toISOString() : '';
}

function minDatetimeLocal(): string {
  return isoToDatetimeLocal(new Date().toISOString()).slice(0, 16);
}

interface KukaiFormState {
  name: string;
  detail: string;
  toukuLimit: number;
  toukuDeadline: string;
  senkuDeadline: string;
  isPublic: boolean;
  isClosed: boolean;
  toukuOverAction: 'EXCLUDE' | 'EXTEND';
  senkuOverAction: 'FORCE' | 'EXTEND';
  sen: { id: string; name: string; limit: number; score: number }[];
}

// 句会作成・編集画面（2.8）
export default function KukaiFormPage({ editKukaiId }: { editKukaiId?: string }) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const isEdit = !!editKukaiId;
  const [existingKukai, setExistingKukai] = useState<Kukai | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const defaultTwoDay = isoToDatetimeLocal(new Date(Date.now() + 2 * 86400000).toISOString());
  const defaultFourDay = isoToDatetimeLocal(new Date(Date.now() + 4 * 86400000).toISOString());

  const [form, setForm] = useState<KukaiFormState>({
    name: '',
    detail: '',
    toukuLimit: 1,
    toukuDeadline: defaultTwoDay,
    senkuDeadline: defaultFourDay,
    isPublic: true,
    isClosed: false,
    toukuOverAction: 'EXCLUDE',
    senkuOverAction: 'FORCE',
    sen: DEFAULT_SEN.map((s, i) => ({ ...s, id: `new-${i}` })),
  });

  useEffect(() => {
    if (!currentUser) { router.push('/login'); return; }
    if (isEdit && editKukaiId) {
      const k = storage.getKukaiById(editKukaiId);
      if (!k || k.hostId !== currentUser.id) { router.push('/mypage'); return; }
      setExistingKukai(k);
      setForm({
        name: k.name,
        detail: k.detail,
        toukuLimit: k.toukuLimit,
        toukuDeadline: isoToDatetimeLocal(k.toukuDeadline),
        senkuDeadline: isoToDatetimeLocal(k.senkuDeadline),
        isPublic: k.isPublic,
        isClosed: k.isClosed,
        toukuOverAction: k.toukuOverAction,
        senkuOverAction: k.senkuOverAction,
        sen: k.sen.map(s => ({ ...s })),
      });
    }
  }, [currentUser, isEdit, editKukaiId, router]);

  if (!currentUser) return null;

  const setField = <K extends keyof KukaiFormState>(k: K, v: KukaiFormState[K]) =>
    setForm(p => ({ ...p, [k]: v }));

  const addSen = () =>
    setForm(p => ({
      ...p,
      sen: [...p.sen, { id: `new-${Date.now()}`, name: '', limit: 1, score: 1 }],
    }));

  const removeSen = (id: string) =>
    setForm(p => ({ ...p, sen: p.sen.filter(s => s.id !== id) }));

  const updateSen = (id: string, key: 'name' | 'limit' | 'score', val: string | number) =>
    setForm(p => ({ ...p, sen: p.sen.map(s => s.id === id ? { ...s, [key]: val } : s) }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = '句会名を入力してください';
    else if (form.name.length > 40) e.name = '40文字以内で入力してください';
    if (form.detail.length > 1000) e.detail = '1000文字以内で入力してください';
    if (form.toukuLimit < 1 || form.toukuLimit > 99) e.toukuLimit = '1〜99の範囲で設定してください';
    if (form.toukuDeadline && form.toukuDeadline < minDatetimeLocal() && !isEdit)
      e.toukuDeadline = '現在時刻より後の日時を設定してください';
    if (form.senkuDeadline && form.toukuDeadline && form.senkuDeadline <= form.toukuDeadline)
      e.senkuDeadline = '選句締切は投句締切より後に設定してください';
    if (form.sen.length === 0) e.sen = '選を1つ以上設定してください';
    form.sen.forEach((s, i) => {
      if (!s.name.trim()) e[`sen_name_${i}`] = '選名を入力してください';
      if (s.score < 1) e[`sen_score_${i}`] = '配点は1以上必要です';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));

    const senList: Sen[] = form.sen.map((s, i) => ({
      id: s.id.startsWith('new-') ? storage.generateId() : s.id,
      name: s.name,
      limit: s.limit,
      score: s.score,
    }));

    if (isEdit && existingKukai) {
      const updated: Kukai = {
        ...existingKukai,
        name: form.name,
        detail: form.detail,
        toukuLimit: form.toukuLimit,
        toukuDeadline: form.toukuDeadline ? datetimeLocalToIso(form.toukuDeadline) : undefined,
        senkuDeadline: form.senkuDeadline ? datetimeLocalToIso(form.senkuDeadline) : undefined,
        isPublic: form.isPublic,
        isClosed: form.isClosed,
        toukuOverAction: form.toukuOverAction,
        senkuOverAction: form.senkuOverAction,
        sen: senList,
      };
      storage.updateKukai(updated);
      showToast('句会情報を更新しました', 'success');
      router.push(`/kukai/${existingKukai.id}`);
    } else {
      const newKukai: Kukai = {
        id: storage.generateId(),
        name: form.name,
        detail: form.detail,
        hostId: currentUser.id,
        toukuLimit: form.toukuLimit,
        toukuDeadline: form.toukuDeadline ? datetimeLocalToIso(form.toukuDeadline) : undefined,
        senkuDeadline: form.senkuDeadline ? datetimeLocalToIso(form.senkuDeadline) : undefined,
        isPublic: form.isPublic,
        isClosed: form.isClosed,
        toukuOverAction: form.toukuOverAction,
        senkuOverAction: form.senkuOverAction,
        sen: senList,
        phase: 'TOUKU',
        participants: [currentUser.id],
        haikus: [],
        selections: [],
        inviteCode: storage.generateInviteCode(),
        createdAt: new Date().toISOString(),
      };
      storage.createKukai(newKukai);
      showToast(`「${form.name}」を作成しました！招待コード: ${newKukai.inviteCode}`, 'success');
      router.push('/mypage');
    }

    setIsLoading(false);
  };

  const handleCancelKukai = () => {
    if (!existingKukai) return;
    storage.updateKukai({ ...existingKukai, phase: 'CANCELLED' });
    showToast('句会を中止しました', 'info');
    router.push('/mypage');
  };

  const toukuPhaseEnded = existingKukai && existingKukai.phase !== 'TOUKU';

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-header">
          <h1>{isEdit ? '句会情報の編集' : '新しい句会を作成'}</h1>
          <p>{isEdit ? '句会の設定を変更できます' : '句会を作成して参加者を招待しましょう'}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
              基本情報
            </h2>

            {/* 1: txt_kukai_name */}
            <div className="form-group">
              <label className="form-label required" htmlFor="txt_kukai_name">句会名</label>
              <input
                id="txt_kukai_name"
                name="txt_kukai_name"
                type="text"
                className="form-input"
                value={form.name}
                onChange={e => setField('name', e.target.value)}
                maxLength={40}
                disabled={toukuPhaseEnded ?? false}
                placeholder="例: 夏の句会 2026"
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
              {toukuPhaseEnded && (
                <p className="form-hint">投句フェーズ終了後は句会名を変更できません</p>
              )}
            </div>

            {/* 2: txtarea_kukai_detail */}
            <div className="form-group">
              <label className="form-label" htmlFor="txtarea_kukai_detail">句会詳細</label>
              <textarea
                id="txtarea_kukai_detail"
                name="txtarea_kukai_detail"
                className="form-textarea"
                value={form.detail}
                onChange={e => setField('detail', e.target.value)}
                maxLength={1000}
                placeholder="テーマや説明、参加方法などを記入してください（最大1000文字）"
                rows={4}
              />
              {errors.detail && <p className="form-error">{errors.detail}</p>}
              <span className="form-hint">{form.detail.length}/1000文字</span>
            </div>

            {/* 3: num_limit_touku */}
            <div className="form-group">
              <label className="form-label required" htmlFor="num_limit_touku">投句制限（1人あたりの最大句数）</label>
              <input
                id="num_limit_touku"
                name="num_limit_touku"
                type="number"
                className="form-input"
                value={form.toukuLimit}
                onChange={e => setField('toukuLimit', Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))}
                min={1}
                max={99}
                style={{ maxWidth: 120 }}
              />
              {errors.toukuLimit && <p className="form-error">{errors.toukuLimit}</p>}
            </div>
          </div>

          {/* 締切設定 */}
          <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
              締切設定
            </h2>
            <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
              未設定の場合は主催者が手動でフェーズを進行します
            </p>

            {/* 4: date_touku_deadline */}
            <div className="form-group">
              <label className="form-label" htmlFor="date_touku_deadline">投句締切日時</label>
              <input
                id="date_touku_deadline"
                name="date_touku_deadline"
                type="datetime-local"
                className="form-input"
                value={form.toukuDeadline}
                onChange={e => setField('toukuDeadline', e.target.value)}
                style={{ maxWidth: 280 }}
              />
              {errors.toukuDeadline && <p className="form-error">{errors.toukuDeadline}</p>}
            </div>

            {/* 5: date_senku_deadline */}
            <div className="form-group">
              <label className="form-label" htmlFor="date_senku_deadline">選句締切日時</label>
              <input
                id="date_senku_deadline"
                name="date_senku_deadline"
                type="datetime-local"
                className="form-input"
                value={form.senkuDeadline}
                onChange={e => setField('senkuDeadline', e.target.value)}
                min={form.toukuDeadline || undefined}
                style={{ maxWidth: 280 }}
              />
              {errors.senkuDeadline && <p className="form-error">{errors.senkuDeadline}</p>}
            </div>
          </div>

          {/* 公開設定 */}
          <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
              公開設定
            </h2>

            <div className="form-group">
              <label className="form-label required">公開範囲</label>
              <div className="radio-group">
                {/* 6: radio_public */}
                <label className="radio-label">
                  <input id="radio_public" name="radio_public" type="radio" checked={form.isPublic} onChange={() => setField('isPublic', true)} />
                  公開（句会一覧に表示）
                </label>
                {/* 7: radio_private */}
                <label className="radio-label">
                  <input id="radio_private" name="radio_private" type="radio" checked={!form.isPublic} onChange={() => setField('isPublic', false)} />
                  非公開（招待コードでのみ参加可能）
                </label>
              </div>
            </div>

            {/* 8: chk_closed */}
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  id="chk_closed"
                  name="chk_closed"
                  type="checkbox"
                  checked={form.isClosed}
                  onChange={e => setField('isClosed', e.target.checked)}
                />
                クローズド（公開範囲設定に関わらず、一覧から非表示）
              </label>
            </div>
          </div>

          {/* 超過時設定 */}
          <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
              締切超過時の処理
            </h2>

            <div className="form-group">
              <label className="form-label required">投句締切超過時</label>
              <div className="radio-group">
                {/* 9: radio_touku_over_1 */}
                <label className="radio-label">
                  <input id="radio_touku_over_1" name="touku_over" type="radio"
                    checked={form.toukuOverAction === 'EXCLUDE'}
                    onChange={() => setField('toukuOverAction', 'EXCLUDE')} />
                  未投句者を参加対象から除外する
                </label>
                {/* 10: radio_touku_over_2 */}
                <label className="radio-label">
                  <input id="radio_touku_over_2" name="touku_over" type="radio"
                    checked={form.toukuOverAction === 'EXTEND'}
                    onChange={() => setField('toukuOverAction', 'EXTEND')} />
                  未投句者の提出完了まで期限を延長する
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required">選句締切超過時</label>
              <div className="radio-group">
                {/* 11: radio_senku_over_1 */}
                <label className="radio-label">
                  <input id="radio_senku_over_1" name="senku_over" type="radio"
                    checked={form.senkuOverAction === 'FORCE'}
                    onChange={() => setField('senkuOverAction', 'FORCE')} />
                  未選句のまま強制的に結果を公開する
                </label>
                {/* 12: radio_senku_over_2 */}
                <label className="radio-label">
                  <input id="radio_senku_over_2" name="senku_over" type="radio"
                    checked={form.senkuOverAction === 'EXTEND'}
                    onChange={() => setField('senkuOverAction', 'EXTEND')} />
                  未選句者の完了まで期限を延長する
                </label>
              </div>
            </div>
          </div>

          {/* 選設定 */}
          <div className="card animate-fade-in" style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--color-washi-deeper)', paddingBottom: 'var(--space-sm)' }}>
              選の設定
            </h2>
            <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-md)' }}>
              選句フェーズで使用する「選」（特選・並選など）を設定します
            </p>
            {errors.sen && <p className="form-error" style={{ marginBottom: 'var(--space-md)' }}>{errors.sen}</p>}

            {/* 13: div_sen_area */}
            <div id="div_sen_area" className="flex-col gap-md">
              {form.sen.map((s, i) => (
                <div key={s.id} style={{
                  display: 'grid', gridTemplateColumns: '1fr 100px 100px auto',
                  gap: 'var(--space-sm)', alignItems: 'end',
                  background: 'var(--color-washi)', padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                }}>
                  <div>
                    <label className="form-label required" htmlFor={`txt_sen_name_${i}`}>選名</label>
                    {/* 14: txt_sen_name */}
                    <input
                      id={`txt_sen_name_${i}`}
                      name="txt_sen_name"
                      type="text"
                      className="form-input"
                      value={s.name}
                      onChange={e => updateSen(s.id, 'name', e.target.value)}
                      maxLength={10}
                      placeholder="例: 特選"
                    />
                    {errors[`sen_name_${i}`] && <p className="form-error">{errors[`sen_name_${i}`]}</p>}
                  </div>
                  <div>
                    <label className="form-label required" htmlFor={`num_sen_limit_${i}`}>上限</label>
                    {/* 15: num_sen_limit */}
                    <input
                      id={`num_sen_limit_${i}`}
                      name="num_sen_limit"
                      type="number"
                      className="form-input"
                      value={s.limit}
                      onChange={e => updateSen(s.id, 'limit', Math.max(0, Math.min(999, parseInt(e.target.value) || 0)))}
                      min={0}
                      max={999}
                    />
                  </div>
                  <div>
                    <label className="form-label required" htmlFor={`num_sen_score_${i}`}>得点</label>
                    {/* 16: num_sen_score */}
                    <input
                      id={`num_sen_score_${i}`}
                      name="num_sen_score"
                      type="number"
                      className="form-input"
                      value={s.score}
                      onChange={e => updateSen(s.id, 'score', Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))}
                      min={1}
                      max={999}
                    />
                    {errors[`sen_score_${i}`] && <p className="form-error">{errors[`sen_score_${i}`]}</p>}
                  </div>
                  <div>
                    {/* 17: btn_remove_sen */}
                    <button
                      id="btn_remove_sen"
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeSen(s.id)}
                      style={{ color: 'var(--color-crimson)' }}
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* 18: btn_add_sen */}
            <button
              id="btn_add_sen"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={addSen}
              style={{ marginTop: 'var(--space-md)' }}
            >
              ＋ 追加
            </button>
          </div>

          {/* アクションボタン */}
          <div className="flex gap-sm" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost" onClick={() => router.back()}>
              キャンセル
            </button>
            {!isEdit ? (
              /* 19: btn_submit_kukai */
              <button
                id="btn_submit_kukai"
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? '作成中...' : '句会を作成する'}
              </button>
            ) : (
              <>
                {/* 21: btn_cancel_kukai */}
                <button
                  id="btn_cancel_kukai"
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setShowCancelModal(true)}
                >
                  句会を中止（削除）する
                </button>
                {/* 20: btn_update_kukai_config */}
                <button
                  id="btn_update_kukai_config"
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? '保存中...' : '変更内容を保存'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      {showCancelModal && (
        <ConfirmModal
          title="句会を中止しますか？"
          message="本当に中止しますか？この操作は取り消せません。すべての投句・選句データが失われます。"
          confirmLabel="中止する"
          cancelLabel="キャンセル"
          isDanger
          onConfirm={handleCancelKukai}
          onCancel={() => setShowCancelModal(false)}
        />
      )}
    </div>
  );
}
