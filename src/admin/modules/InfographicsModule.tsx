'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useVillageData } from '../../context/VillageDataContext';
import { REAL_MONGGOL_PADUKUHAN } from '../../data/monggolData';
import { slugifyText } from '../../lib/mediaUtils';
import type { DemographicGroup, InfographicsData } from '../../types/village';
import type { ToastMessage } from '../components/ToastBanner';

interface InfographicsModuleProps {
  onToast: (msg: ToastMessage) => void;
}

export const InfographicsModule: React.FC<InfographicsModuleProps> = ({ onToast }) => {
  const { adminData, saveInfographics } = useVillageData();
  const [form, setForm] = useState<InfographicsData>(() =>
    structuredClone(adminData.infographics)
  );
  const [activeGroup, setActiveGroup] = useState<'age' | 'livelihood' | 'education' | 'padukuhan'>(
    'age'
  );
  const [saving, setSaving] = useState(false);
  const isDirtyRef = useRef(false);

  useEffect(() => {
    if (isDirtyRef.current) return;
    setForm(structuredClone(adminData.infographics));
  }, [adminData.infographics]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveInfographics(form);
      isDirtyRef.current = false;
      setForm(structuredClone(saved));
      onToast({ type: 'success', text: 'Data infografis dan statistik berhasil diperbarui.' });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data infografis.',
      });
    } finally {
      setSaving(false);
    }
  };

  const updateDemoRow = (
    key: 'ageDistribution' | 'livelihoodDistribution' | 'educationDistribution',
    idx: number,
    patch: Partial<DemographicGroup>
  ) => {
    isDirtyRef.current = true;
    setForm((prev) => {
      const nextList = [...prev[key]];
      nextList[idx] = { ...nextList[idx], ...patch };
      return { ...prev, [key]: nextList };
    });
  };

  const addDemoRow = (
    key: 'ageDistribution' | 'livelihoodDistribution' | 'educationDistribution'
  ) => {
    isDirtyRef.current = true;
    setForm((prev) => ({
      ...prev,
      [key]: [...prev[key], { label: 'Kategori Baru', count: 0, percentage: 0 }],
    }));
  };

  const removeDemoRow = (
    key: 'ageDistribution' | 'livelihoodDistribution' | 'educationDistribution',
    idx: number
  ) => {
    isDirtyRef.current = true;
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  const currentDemoKey =
    activeGroup === 'age'
      ? 'ageDistribution'
      : activeGroup === 'livelihood'
        ? 'livelihoodDistribution'
        : 'educationDistribution';

  return (
    <form
      onSubmit={handleSave}
      onChangeCapture={() => {
        isDirtyRef.current = true;
      }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Infografis &amp; Statistik Wilayah</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Perbarui angka kependudukan, luas wilayah, mata pencaharian, pendidikan, dan daftar padukuhan.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors disabled:opacity-60 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Semua Statistik'}</span>
        </button>
      </div>

      {/* Kartu Indikator Utama */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#252B28]/10">
          <h3 className="text-base font-bold text-[#234B38]">
            Statistik Utama (Tampil di Beranda &amp; Infografis)
          </h3>
          <button
            type="button"
            onClick={() => {
              isDirtyRef.current = true;
              setForm({
                ...form,
                summaryStats: [
                  ...form.summaryStats,
                  {
                    id: `stat-${Date.now()}`,
                    label: 'Indikator Baru',
                    value: '0',
                    unit: '',
                    note: '',
                    isActive: true,
                    isPrototype: false,
                  },
                ],
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#252B28]/15 text-xs font-semibold text-[#234B38] hover:bg-[#F7F6F0] self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Indikator Statistik</span>
          </button>
        </div>

        {form.summaryStats.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F7F6F0] border border-[#252B28]/10 text-center text-xs text-[#777D78]">
            Belum ada indikator statistik utama. Klik &ldquo;Tambah Indikator Statistik&rdquo; untuk menambahkan data jumlah penduduk, kepala keluarga, luas wilayah, atau padukuhan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {form.summaryStats.map((stat, idx) => (
              <div
                key={stat.id}
                className="p-4 rounded-xl bg-[#F7F6F0] border border-[#252B28]/10 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#234B38] mb-1">Label</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...form.summaryStats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm({ ...form, summaryStats: next });
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#234B38] mb-1">Nilai</label>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => {
                        const next = [...form.summaryStats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, summaryStats: next });
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#234B38] mb-1">Satuan</label>
                    <input
                      type="text"
                      value={stat.unit}
                      onChange={(e) => {
                        const next = [...form.summaryStats];
                        next[idx] = { ...next[idx], unit: e.target.value };
                        setForm({ ...form, summaryStats: next });
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#234B38] mb-1">Catatan</label>
                    <input
                      type="text"
                      value={stat.note}
                      onChange={(e) => {
                        const next = [...form.summaryStats];
                        next[idx] = { ...next[idx], note: e.target.value };
                        setForm({ ...form, summaryStats: next });
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-xs"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#234B38]">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={stat.isActive !== false}
                        onChange={(e) => {
                          const next = [...form.summaryStats];
                          next[idx] = { ...next[idx], isActive: e.target.checked };
                          setForm({ ...form, summaryStats: next });
                        }}
                        className="w-3.5 h-3.5 accent-[#234B38]"
                      />
                      <span>Tampil di Publik</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(stat.isPrototype)}
                        onChange={(e) => {
                          const next = [...form.summaryStats];
                          next[idx] = { ...next[idx], isPrototype: e.target.checked };
                          setForm({ ...form, summaryStats: next });
                        }}
                        className="w-3.5 h-3.5 accent-[#234B38]"
                      />
                      <span>Sembunyikan Sementara</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      isDirtyRef.current = true;
                      setForm({
                        ...form,
                        summaryStats: form.summaryStats.filter((_, i) => i !== idx),
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[#DC2626] hover:bg-[#DC2626]/10"
                    aria-label={`Hapus indikator ${stat.label}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Kategori Demografi & Padukuhan */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap gap-2 pb-4 border-b border-[#252B28]/10">
          {(
            [
              { key: 'age', label: 'Kelompok Usia' },
              { key: 'livelihood', label: 'Mata Pencaharian' },
              { key: 'education', label: 'Pendidikan' },
              { key: 'padukuhan', label: 'Data Padukuhan' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveGroup(tab.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeGroup === tab.key
                  ? 'bg-[#234B38] text-white'
                  : 'bg-[#F7F6F0] text-[#252B28] hover:bg-[#EAECE2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeGroup !== 'padukuhan' ? (
          <div className="space-y-3">
            {form[currentDemoKey].map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-lg bg-[#F7F6F0]"
              >
                <div className="sm:col-span-6">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) =>
                      updateDemoRow(currentDemoKey, idx, { label: e.target.value })
                    }
                    placeholder="Nama kategori..."
                    className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    value={row.count}
                    onChange={(e) =>
                      updateDemoRow(currentDemoKey, idx, { count: Number(e.target.value) || 0 })
                    }
                    placeholder="Jumlah"
                    className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm font-mono tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    value={row.percentage}
                    onChange={(e) =>
                      updateDemoRow(currentDemoKey, idx, {
                        percentage: Number(e.target.value) || 0,
                      })
                    }
                    placeholder="%"
                    className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm font-mono tabular-nums"
                  />
                </div>
                <div className="sm:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => removeDemoRow(currentDemoKey, idx)}
                    className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addDemoRow(currentDemoKey)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#252B28]/15 text-xs font-semibold text-[#234B38] hover:bg-[#F7F6F0]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Kategori</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {form.padukuhanList.map((pad, idx) => (
              <div
                key={pad.id}
                className="p-3 rounded-lg bg-[#F7F6F0] space-y-2.5"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      value={pad.namePlaceholder}
                      onChange={(e) => {
                        const next = [...form.padukuhanList];
                        const nameVal = e.target.value;
                        next[idx] = {
                          ...next[idx],
                          namePlaceholder: nameVal,
                          slug: next[idx].slug || slugifyText(nameVal),
                        };
                        setForm({ ...form, padukuhanList: next });
                      }}
                      placeholder="Nama Padukuhan"
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      value={pad.householdsEstimate}
                      onChange={(e) => {
                        const next = [...form.padukuhanList];
                        next[idx] = {
                          ...next[idx],
                          householdsEstimate: Number(e.target.value) || 0,
                        };
                        setForm({ ...form, padukuhanList: next });
                      }}
                      placeholder="KK"
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      value={pad.populationEstimate}
                      onChange={(e) => {
                        const next = [...form.padukuhanList];
                        next[idx] = {
                          ...next[idx],
                          populationEstimate: Number(e.target.value) || 0,
                        };
                        setForm({ ...form, padukuhanList: next });
                      }}
                      placeholder="Jiwa"
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={pad.mainFocus}
                      onChange={(e) => {
                        const next = [...form.padukuhanList];
                        next[idx] = { ...next[idx], mainFocus: e.target.value };
                        setForm({ ...form, padukuhanList: next });
                      }}
                      placeholder="Potensi menonjol"
                      className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-xs"
                    />
                  </div>
                  <div className="md:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        isDirtyRef.current = true;
                        setForm({
                          ...form,
                          padukuhanList: form.padukuhanList.filter((_, i) => i !== idx),
                        });
                      }}
                      className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                      aria-label="Hapus padukuhan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                    <span className="text-[11px] font-semibold text-[#777D78]">Slug:</span>
                    <input
                      type="text"
                      value={pad.slug || ''}
                      onChange={(e) => {
                        const next = [...form.padukuhanList];
                        next[idx] = { ...next[idx], slug: slugifyText(e.target.value) };
                        setForm({ ...form, padukuhanList: next });
                      }}
                      placeholder={slugifyText(pad.namePlaceholder || 'padukuhan')}
                      className="px-2.5 py-1 bg-white border border-[#252B28]/10 rounded text-[11px] font-mono text-[#234B38] w-full max-w-xs"
                    />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#234B38]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pad.isActive !== false}
                        onChange={(e) => {
                          const next = [...form.padukuhanList];
                          next[idx] = { ...next[idx], isActive: e.target.checked };
                          setForm({ ...form, padukuhanList: next });
                        }}
                        className="w-3.5 h-3.5 accent-[#234B38]"
                      />
                      <span>Aktif di Publik</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(pad.isPrototype)}
                        onChange={(e) => {
                          const next = [...form.padukuhanList];
                          next[idx] = { ...next[idx], isPrototype: e.target.checked };
                          setForm({ ...form, padukuhanList: next });
                        }}
                        className="w-3.5 h-3.5 accent-[#234B38]"
                      />
                      <span>Sembunyikan Sementara</span>
                    </label>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  isDirtyRef.current = true;
                  setForm({
                    ...form,
                    padukuhanList: [
                      ...form.padukuhanList,
                      {
                        id: `pad-${Date.now()}`,
                        slug: `padukuhan-baru-${form.padukuhanList.length + 1}`,
                        namePlaceholder: 'Padukuhan Baru',
                        householdsEstimate: 0,
                        populationEstimate: 0,
                        mainFocus: 'Pertanian & Masyarakat',
                        isActive: true,
                        isPrototype: false,
                      },
                    ],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#252B28]/15 text-xs font-semibold text-[#234B38] hover:bg-[#F7F6F0]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tambah Padukuhan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  isDirtyRef.current = true;
                  const existingBySlug = new Map(
                    form.padukuhanList.map((p) => [
                      (p.slug || slugifyText(p.namePlaceholder)).toLowerCase(),
                      p,
                    ])
                  );
                  const mergedOfficial = REAL_MONGGOL_PADUKUHAN.map((official) => {
                    const existing = existingBySlug.get(
                      (official.slug || slugifyText(official.namePlaceholder)).toLowerCase()
                    );
                    return existing
                      ? { ...existing, namePlaceholder: official.namePlaceholder }
                      : { ...official };
                  });
                  setForm({
                    ...form,
                    padukuhanList: mergedOfficial,
                  });
                  onToast({
                    type: 'success',
                    text: 'Daftar 9 padukuhan resmi Monggol dimuat. Klik Simpan Perubahan untuk menyimpan.',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAECE2] hover:bg-[#DDE1D2] text-xs font-semibold text-[#234B38]"
              >
                <span>Gunakan 9 Padukuhan Resmi Monggol</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </form>
  );
};
