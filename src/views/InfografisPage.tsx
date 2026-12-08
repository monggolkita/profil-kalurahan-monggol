'use client';

import React, { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';

type TabKey = 'demografi' | 'ekonomi' | 'padukuhan';

export const InfografisPage: React.FC = () => {
  const { publicData } = useVillageData();
  const data = publicData.infographics;
  const [activeTab, setActiveTab] = useState<TabKey>('demografi');

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Data & Statistik Wilayah"
        title="Infografis Kalurahan Monggol"
        description="Visualisasi data kependudukan, komposisi usia, pendidikan, mata pencaharian, serta sebaran padukuhan di Kalurahan Monggol."
        breadcrumbLabel="Infografis"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Ringkasan Angka Utama */}
        {data.summaryStats.length === 0 ? (
          <div className="bg-white border border-[#252B28]/10 rounded-xl p-8 text-center text-sm text-[#777D78]">
            Data statistik utama kalurahan belum dipublikasikan.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {data.summaryStats.map((stat) => (
              <div
                key={stat.id}
                className="bg-white border border-[#252B28]/10 rounded-xl p-5 sm:p-6"
              >
                <div className="text-xs font-medium text-[#777D78]">{stat.label}</div>
                <div className="text-3xl sm:text-4xl font-bold text-[#234B38] tabular-nums mt-2">
                  {stat.value}
                </div>
                <div className="text-xs font-medium text-[#376B4D] mt-1">{stat.unit}</div>
                <div className="text-[11px] text-[#777D78] mt-3 pt-3 border-t border-[#252B28]/10">
                  {stat.note}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab Kategori Infografis */}
        <div className="mt-10 flex flex-wrap gap-2 border-b border-[#252B28]/10 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('demografi')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'demografi'
                ? 'bg-[#234B38] text-white'
                : 'bg-white border border-[#252B28]/12 text-[#252B28] hover:border-[#376B4D]'
            }`}
          >
            Komposisi Usia &amp; Pendidikan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ekonomi')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'ekonomi'
                ? 'bg-[#234B38] text-white'
                : 'bg-white border border-[#252B28]/12 text-[#252B28] hover:border-[#376B4D]'
            }`}
          >
            Mata Pencaharian Warga
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('padukuhan')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'padukuhan'
                ? 'bg-[#234B38] text-white'
                : 'bg-white border border-[#252B28]/12 text-[#252B28] hover:border-[#376B4D]'
            }`}
          >
            Sebaran Padukuhan
          </button>
        </div>

        {/* Konten Tab */}
        {activeTab === 'demografi' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#234B38]">
                Kelompok Usia Penduduk
              </h2>
              <p className="text-xs text-[#777D78] mt-1">
                Proporsi penduduk berdasarkan kelompok usia di Kalurahan Monggol
              </p>
              <div className="mt-6 space-y-5">
                {data.ageDistribution.length === 0 ? (
                  <p className="text-sm text-[#777D78]">Data kelompok usia belum dipublikasikan.</p>
                ) : (
                  data.ageDistribution.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-[#252B28]">{item.label}</span>
                        <span className="font-mono tabular-nums text-xs text-[#376B4D]">
                          {item.count.toLocaleString('id-ID')} jiwa ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F7F6F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#234B38]"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#234B38]">
                Tingkat Pendidikan
              </h2>
              <p className="text-xs text-[#777D78] mt-1">
                Distribusi jenjang pendidikan warga Kalurahan Monggol
              </p>
              <div className="mt-6 space-y-5">
                {data.educationDistribution.length === 0 ? (
                  <p className="text-sm text-[#777D78]">Data tingkat pendidikan belum dipublikasikan.</p>
                ) : (
                  data.educationDistribution.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-[#252B28]">{item.label}</span>
                        <span className="font-mono tabular-nums text-xs text-[#376B4D]">
                          {item.count.toLocaleString('id-ID')} jiwa ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F7F6F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#376B4D]"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ekonomi' && (
          <div className="mt-8 bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-8">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-[#234B38]">
                Distribusi Mata Pencaharian Utama
              </h2>
              <p className="text-sm text-[#777D78] mt-1">
                Gambaran sektor pekerjaan warga usia produktif di Kalurahan Monggol.
              </p>
            </div>

            <div className="mt-8 space-y-5 max-w-3xl">
              {data.livelihoodDistribution.length === 0 ? (
                <p className="text-sm text-[#777D78]">Data mata pencaharian belum dipublikasikan.</p>
              ) : (
                data.livelihoodDistribution.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-semibold text-[#252B28]">{item.label}</span>
                      <span className="font-mono tabular-nums text-sm text-[#234B38]">
                        {item.count.toLocaleString('id-ID')} · {item.percentage}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-[#F7F6F0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#376B4D]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'padukuhan' && (
          <div className="mt-8 bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-[#252B28]/10">
              <h2 className="text-lg font-bold text-[#234B38]">
                Daftar Wilayah Padukuhan
              </h2>
              <p className="text-xs text-[#777D78] mt-1">
                Pembagian wilayah padukuhan beserta data kepala keluarga, jumlah jiwa, dan potensi utama masing-masing wilayah.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F6F0] text-xs font-semibold uppercase tracking-wider text-[#777D78] border-b border-[#252B28]/10">
                    <th className="py-3.5 px-5">No</th>
                    <th className="py-3.5 px-5">Padukuhan</th>
                    <th className="py-3.5 px-5 text-right">Perkiraan KK</th>
                    <th className="py-3.5 px-5 text-right">Perkiraan Jiwa</th>
                    <th className="py-3.5 px-5">Potensi Menonjol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252B28]/10 text-sm">
                  {data.padukuhanList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-5 text-center text-sm text-[#777D78]">
                        Belum ada data padukuhan yang dipublikasikan.
                      </td>
                    </tr>
                  ) : (
                    data.padukuhanList.map((pad, idx) => (
                      <tr key={pad.id} className="hover:bg-[#F7F6F0]/60 transition-colors">
                        <td className="py-3.5 px-5 font-mono text-xs text-[#777D78] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-[#234B38]">
                          {pad.namePlaceholder}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#252B28]">
                          {pad.householdsEstimate}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#252B28]">
                          {pad.populationEstimate}
                        </td>
                        <td className="py-3.5 px-5 text-[#777D78]">{pad.mainFocus}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
