'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { useVillageData } from '../../context/VillageDataContext';
import type { VillageImageRef, VillageProfile } from '../../types/village';
import { ImageUploader } from '../components/ImageUploader';
import type { ToastMessage } from '../components/ToastBanner';

interface ProfileModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const DEFAULT_BOUNDARIES = [
  { direction: 'Utara', neighbor: '' },
  { direction: 'Timur', neighbor: '' },
  { direction: 'Selatan', neighbor: '' },
  { direction: 'Barat', neighbor: '' },
];

export const ProfileModule: React.FC<ProfileModuleProps> = ({ onToast }) => {
  const { adminData, saveProfile } = useVillageData();
  const [form, setForm] = useState<VillageProfile>(() => structuredClone(adminData.profile));
  const [historyText, setHistoryText] = useState(() =>
    adminData.profile.historyParagraphs.join('\n\n')
  );
  const [missionsText, setMissionsText] = useState(() =>
    adminData.profile.missions.join('\n')
  );
  const [extendedSambutanText, setExtendedSambutanText] = useState(() =>
    adminData.profile.lurahWelcome.extendedMessage.join('\n\n')
  );
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const savingPhotoRef = useRef(false);
  const isDirtyRef = useRef(false);
  const dirtyVersionRef = useRef(0);
  const formRef = useRef<VillageProfile>(form);
  formRef.current = form;

  useEffect(() => {
    if (isDirtyRef.current) return;
    setForm(structuredClone(adminData.profile));
    setHistoryText(adminData.profile.historyParagraphs.join('\n\n'));
    setMissionsText(adminData.profile.missions.join('\n'));
    setExtendedSambutanText(adminData.profile.lurahWelcome.extendedMessage.join('\n\n'));
  }, [adminData.profile]);

  const buildPayload = (source: VillageProfile, publishOverride?: boolean): VillageProfile => ({
    ...source,
    isPublished: publishOverride ?? source.isPublished,
    historyParagraphs: historyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean),
    missions: missionsText
      .split('\n')
      .map((m) => m.trim())
      .filter(Boolean),
    boundaries: source.boundaries.filter((b) => b.direction.trim() || b.neighbor.trim()),
    lurahWelcome: {
      ...source.lurahWelcome,
      extendedMessage: extendedSambutanText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    },
  });

  const persistProfile = async (
    targetForm: VillageProfile,
    publishOverride?: boolean,
    successText?: string
  ) => {
    if (!targetForm.name.trim()) {
      onToast({ type: 'error', text: 'Nama kalurahan wajib diisi.' });
      return;
    }

    const versionAtSaveStart = dirtyVersionRef.current;
    setSaving(true);
    try {
      const updated = buildPayload(targetForm, publishOverride);
      const saved = await saveProfile(updated);
      if (dirtyVersionRef.current === versionAtSaveStart) {
        isDirtyRef.current = false;
        setForm(structuredClone(saved));
        setHistoryText(saved.historyParagraphs.join('\n\n'));
        setMissionsText(saved.missions.join('\n'));
        setExtendedSambutanText(saved.lurahWelcome.extendedMessage.join('\n\n'));
      }
      onToast({
        type: 'success',
        text:
          successText ||
          (saved.isPublished
            ? 'Profil Kalurahan Monggol disimpan dan ditampilkan di website publik.'
            : 'Profil Kalurahan Monggol disimpan sebagai draf.'),
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan profil.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistProfile(formRef.current, true);
  };

  const handleLurahPhotoStateChange = (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    isDirtyRef.current = true;
    setForm((prev) => {
      const updated: VillageProfile = {
        ...prev,
        lurahWelcome: {
          ...prev.lurahWelcome,
          photo: nextPhoto,
        },
      };
      formRef.current = updated;
      return updated;
    });
  };

  const handleLurahPhotoCommitted = async (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    const latest = formRef.current;
    const nextForm: VillageProfile = {
      ...latest,
      isPublished: true,
      lurahWelcome: {
        ...latest.lurahWelcome,
        photo: nextPhoto,
      },
    };
    formRef.current = nextForm;
    setForm(nextForm);

    if (savingPhotoRef.current) return;

    savingPhotoRef.current = true;
    try {
      await persistProfile(
        nextForm,
        true,
        nextPhoto.url
          ? 'Foto Lurah berhasil diperbarui dan langsung tampil di website publik.'
          : 'Foto Lurah berhasil dihapus dan diperbarui di website publik.'
      );
    } finally {
      savingPhotoRef.current = false;
    }
  };

  const handleHeroPhotoStateChange = (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    isDirtyRef.current = true;
    setForm((prev) => {
      const updated: VillageProfile = {
        ...prev,
        heroPhoto: nextPhoto,
      };
      formRef.current = updated;
      return updated;
    });
  };

  const handleHeroPhotoCommitted = async (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    const latest = formRef.current;
    const nextForm: VillageProfile = {
      ...latest,
      isPublished: true,
      heroPhoto: nextPhoto,
    };
    formRef.current = nextForm;
    setForm(nextForm);

    if (savingPhotoRef.current) return;

    savingPhotoRef.current = true;
    try {
      await persistProfile(
        nextForm,
        true,
        nextPhoto.url
          ? 'Foto Sampul Utama (Hero) berhasil diperbarui dan tampil di portal publik.'
          : 'Foto Sampul Utama dikembalikan ke gambar bawaan portal.'
      );
    } finally {
      savingPhotoRef.current = false;
    }
  };

  const handleAreaPhotoStateChange = (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    isDirtyRef.current = true;
    setForm((prev) => {
      const updated: VillageProfile = {
        ...prev,
        areaPhoto: nextPhoto,
      };
      formRef.current = updated;
      return updated;
    });
  };

  const handleAreaPhotoCommitted = async (nextPhoto: VillageImageRef) => {
    dirtyVersionRef.current += 1;
    const latest = formRef.current;
    const nextForm: VillageProfile = {
      ...latest,
      isPublished: true,
      areaPhoto: nextPhoto,
    };
    formRef.current = nextForm;
    setForm(nextForm);

    if (savingPhotoRef.current) return;

    savingPhotoRef.current = true;
    try {
      await persistProfile(
        nextForm,
        true,
        nextPhoto.url
          ? 'Foto Wilayah / Lahan Pertanian berhasil diperbarui dan tampil di beranda publik.'
          : 'Foto Wilayah dikembalikan ke gambar bawaan portal.'
      );
    } finally {
      savingPhotoRef.current = false;
    }
  };

  const boundariesToRender =
    form.boundaries.length > 0 ? form.boundaries : DEFAULT_BOUNDARIES;

  return (
    <form
      noValidate
      onSubmit={handleSaveAndPublish}
      onChangeCapture={() => {
        dirtyVersionRef.current += 1;
        isDirtyRef.current = true;
      }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Profil Kalurahan</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Perbarui identitas wilayah, sejarah, batas geografis, visi misi, kontak kantor, dan sambutan Lurah.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            disabled={saving || uploadingPhoto}
            onClick={() => void persistProfile(formRef.current, false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#252B28]/20 bg-white hover:bg-[#F7F6F0] text-[#234B38] text-sm font-medium transition-colors disabled:opacity-60"
          >
            <span>{form.isPublished ? 'Tarik ke Draf (Sembunyikan)' : 'Simpan sebagai Draf'}</span>
          </button>
          <button
            type="submit"
            disabled={saving || uploadingPhoto}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>
              {saving
                ? 'Menyimpan...'
                : form.isPublished
                  ? 'Simpan Perubahan'
                  : 'Simpan & Publikasikan'}
            </span>
          </button>
        </div>
      </div>

      {!form.isPublished && (
        <div className="bg-[#FFFBEB] border border-[#D97706]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#92400E]">
              Profil Kalurahan masih berstatus Draf
            </p>
            <p className="text-xs text-[#B45309] mt-0.5">
              Perubahan profil dan Foto Lurah baru akan tampil di website publik setelah diterbitkan.
            </p>
          </div>
          <button
            type="button"
            disabled={saving || uploadingPhoto}
            onClick={() => void persistProfile(formRef.current, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold transition-colors shrink-0 disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Terbitkan ke Publik Sekarang</span>
          </button>
        </div>
      )}

      {/* Pengaturan Publikasi & Catatan Internal */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#252B28]/10">
          <h3 className="text-base font-bold text-[#234B38]">
            Status Publikasi &amp; Catatan Pengelola
          </h3>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-md self-start sm:self-auto ${
              form.isPublished
                ? 'bg-[#16A34A]/10 text-[#15803D]'
                : 'bg-[#D97706]/10 text-[#B45309]'
            }`}
          >
            {form.isPublished ? 'Tampil di Portal Publik' : 'Draf (Disembunyikan)'}
          </span>
        </div>

        <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={Boolean(form.isPublished)}
            onChange={(e) => setForm((prev) => ({ ...prev, isPublished: e.target.checked }))}
            className="mt-1 w-4 h-4 accent-[#234B38] rounded"
          />
          <span>
            <span className="block text-sm font-semibold text-[#234B38]">
              Tampilkan Profil Kalurahan di Website Publik
            </span>
            <span className="block text-xs text-[#777D78]">
              Saat aktif, seluruh perubahan profil, sambutan, Foto Lurah, dan kontak kantor langsung tampil untuk pengunjung.
            </span>
          </span>
        </label>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">
            Catatan Internal Pengelola (Tidak Tampil ke Publik)
          </label>
          <textarea
            rows={2}
            value={form.internalNotes || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, internalNotes: e.target.value }))}
            placeholder="Catatan verifikasi data bersama perangkat kalurahan..."
            className="w-full px-3.5 py-2.5 bg-[#F7F6F0] border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>
      </section>

      {/* Foto Sampul Utama & Wilayah */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-6">
        <div className="pb-3 border-b border-[#252B28]/10">
          <h3 className="text-base font-bold text-[#234B38]">
            Foto Sampul Utama &amp; Gambaran Wilayah
          </h3>
          <p className="text-xs text-[#777D78] mt-1">
            Ganti foto latar halaman utama (Hero), halaman Profil Kalurahan, serta foto bentang alam wilayah pada beranda.
          </p>
        </div>

        <ImageUploader
          label="Foto Sampul Utama (Hero Beranda &amp; Banner Profil)"
          value={
            form.heroPhoto || {
              assetKey: 'heroLandscape',
              alt: 'Pemandangan lanskap Kalurahan Monggol',
            }
          }
          onChange={handleHeroPhotoStateChange}
          onMediaCommitted={(nextPhoto) => void handleHeroPhotoCommitted(nextPhoto)}
          onUploadingChange={setUploadingPhoto}
          helperText="Otomatis tersimpan & tampil di banner utama website publik."
        />

        <div className="pt-4 border-t border-[#252B28]/10 space-y-3">
          <ImageUploader
            label="Foto Bentang Wilayah / Lahan Pertanian (Beranda)"
            value={
              form.areaPhoto || {
                assetKey: 'agricultureTerraces',
                alt: 'Bentang alam lahan pertanian Kalurahan Monggol',
              }
            }
            onChange={handleAreaPhotoStateChange}
            onMediaCommitted={(nextPhoto) => void handleAreaPhotoCommitted(nextPhoto)}
            onUploadingChange={setUploadingPhoto}
            helperText="Otomatis tersimpan & tampil pada bagian Profil Kalurahan di beranda."
          />
          <div>
            <label className="block text-xs font-medium text-[#777D78] mb-1">
              Keterangan / Caption Foto Wilayah (Opsional)
            </label>
            <input
              type="text"
              value={form.areaPhoto?.caption || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  areaPhoto: {
                    ...(prev.areaPhoto || {
                      assetKey: 'agricultureTerraces',
                      alt: 'Bentang alam lahan pertanian Kalurahan Monggol',
                    }),
                    caption: e.target.value,
                  },
                }))
              }
              placeholder="Contoh: Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul."
              className="w-full px-3.5 py-2 border border-[#252B28]/15 rounded-lg text-xs focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Identitas & Deskripsi Umum */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#234B38] pb-3 border-b border-[#252B28]/10">
          Identitas &amp; Deskripsi Umum
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Nama Kalurahan</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Semboyan / Tagline Hero</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Kapanewon</label>
            <input
              type="text"
              value={form.kapanewon}
              onChange={(e) => setForm((prev) => ({ ...prev, kapanewon: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Kabupaten</label>
            <input
              type="text"
              value={form.kabupaten}
              onChange={(e) => setForm((prev) => ({ ...prev, kabupaten: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Provinsi</label>
            <input
              type="text"
              value={form.provinsi}
              onChange={(e) => setForm((prev) => ({ ...prev, provinsi: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">Deskripsi Umum Kalurahan</label>
          <textarea
            rows={3}
            value={form.shortDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Informasi Geografis</label>
            <textarea
              rows={3}
              value={form.geographyOverview}
              onChange={(e) => setForm((prev) => ({ ...prev, geographyOverview: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Gambaran Kawasan &amp; Permukiman</label>
            <textarea
              rows={3}
              value={form.areaOverview}
              onChange={(e) => setForm((prev) => ({ ...prev, areaOverview: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2 space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-semibold text-[#234B38]">Batas Wilayah Kalurahan</label>
            <button
              type="button"
              onClick={() => {
                isDirtyRef.current = true;
                setForm((prev) => {
                  const currentBounds =
                    prev.boundaries.length > 0 ? prev.boundaries : DEFAULT_BOUNDARIES;
                  return {
                    ...prev,
                    boundaries: [...currentBounds, { direction: '', neighbor: '' }],
                  };
                });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#252B28]/15 text-xs font-semibold text-[#234B38] hover:bg-[#F7F6F0]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Batas</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {boundariesToRender.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-[#F7F6F0] p-2.5 rounded-lg">
                <input
                  type="text"
                  value={item.direction}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => {
                      const base = prev.boundaries.length > 0 ? prev.boundaries : DEFAULT_BOUNDARIES;
                      const next = [...base];
                      next[idx] = { ...next[idx], direction: val };
                      return { ...prev, boundaries: next };
                    });
                  }}
                  placeholder="Arah (mis. Utara)"
                  className="w-28 px-2.5 py-2 bg-white border border-[#252B28]/15 rounded-lg text-xs font-semibold text-[#234B38]"
                />
                <input
                  type="text"
                  value={item.neighbor}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => {
                      const base = prev.boundaries.length > 0 ? prev.boundaries : DEFAULT_BOUNDARIES;
                      const next = [...base];
                      next[idx] = { ...next[idx], neighbor: val };
                      return { ...prev, boundaries: next };
                    });
                  }}
                  placeholder="Berbatasan dengan..."
                  className="flex-1 px-2.5 py-2 bg-white border border-[#252B28]/15 rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    isDirtyRef.current = true;
                    setForm((prev) => {
                      const base = prev.boundaries.length > 0 ? prev.boundaries : DEFAULT_BOUNDARIES;
                      return {
                        ...prev,
                        boundaries: base.filter((_, i) => i !== idx),
                      };
                    });
                  }}
                  className="p-1.5 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                  aria-label="Hapus batas wilayah"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sejarah, Visi & Misi */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#234B38] pb-3 border-b border-[#252B28]/10">
          Sejarah, Visi &amp; Misi
        </h3>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">Ringkasan Sejarah (Tampil di Beranda)</label>
          <textarea
            rows={2}
            value={form.historySummary}
            onChange={(e) => setForm((prev) => ({ ...prev, historySummary: e.target.value }))}
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">
            Narasi Lengkap Sejarah (Pisahkan paragraf dengan baris kosong)
          </label>
          <textarea
            rows={5}
            value={historyText}
            onChange={(e) => setHistoryText(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">Visi Kalurahan</label>
          <textarea
            rows={2}
            value={form.vision}
            onChange={(e) => setForm((prev) => ({ ...prev, vision: e.target.value }))}
            placeholder="Rumusan visi pembangunan Kalurahan Monggol..."
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">
            Misi Kalurahan (Satu poin per baris)
          </label>
          <textarea
            rows={4}
            value={missionsText}
            onChange={(e) => setMissionsText(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>
      </section>

      {/* Sambutan Lurah & Alamat Balai */}
      <section className="bg-white border border-[#252B28]/10 rounded-xl p-6 space-y-5">
        <h3 className="text-base font-bold text-[#234B38] pb-3 border-b border-[#252B28]/10">
          Sambutan Lurah &amp; Kontak Balai Kalurahan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Nama Lurah</label>
            <input
              type="text"
              value={form.lurahWelcome.namePlaceholder}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  lurahWelcome: { ...prev.lurahWelcome, namePlaceholder: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Jabatan</label>
            <input
              type="text"
              value={form.lurahWelcome.position}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  lurahWelcome: { ...prev.lurahWelcome, position: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">Pesan Sambutan Utama</label>
          <textarea
            rows={3}
            value={form.lurahWelcome.message}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                lurahWelcome: { ...prev.lurahWelcome, message: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#234B38] mb-1">
            Paragraf Lanjutan Sambutan (Opsional, pisahkan dengan baris kosong)
          </label>
          <textarea
            rows={3}
            value={extendedSambutanText}
            onChange={(e) => setExtendedSambutanText(e.target.value)}
            placeholder="Tambahkan paragraf lanjutan yang muncul saat pengunjung menekan tombol Selengkapnya..."
            className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
          />
        </div>

        <div className="space-y-3">
          <ImageUploader
            label="Foto Lurah Monggol"
            value={form.lurahWelcome.photo}
            onChange={handleLurahPhotoStateChange}
            onMediaCommitted={(nextPhoto) => void handleLurahPhotoCommitted(nextPhoto)}
            onUploadingChange={setUploadingPhoto}
            helperText="Otomatis tersimpan & tampil di portal publik setelah diunggah."
          />
          <div>
            <label className="block text-xs font-medium text-[#777D78] mb-1">
              Keterangan / Caption Foto Lurah (Opsional)
            </label>
            <input
              type="text"
              value={form.lurahWelcome.photo.caption || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  lurahWelcome: {
                    ...prev.lurahWelcome,
                    photo: { ...prev.lurahWelcome.photo, caption: e.target.value },
                  },
                }))
              }
              placeholder="Contoh: Lurah Kalurahan Monggol, Periode 2021–2027"
              className="w-full px-3.5 py-2 border border-[#252B28]/15 rounded-lg text-xs focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#252B28]/10">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Alamat Balai Kalurahan</label>
            <input
              type="text"
              value={form.officeAddressPlaceholder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, officeAddressPlaceholder: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Jam Pelayanan Kantor</label>
            <input
              type="text"
              value={form.serviceHoursPlaceholder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, serviceHoursPlaceholder: e.target.value }))
              }
              placeholder="Contoh: Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB"
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Telepon Kantor</label>
            <input
              type="text"
              value={form.contactPlaceholder.phone}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactPlaceholder: { ...prev.contactPlaceholder, phone: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Email Resmi</label>
            <input
              type="email"
              value={form.contactPlaceholder.email}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactPlaceholder: { ...prev.contactPlaceholder, email: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Website Resmi (Opsional)</label>
            <input
              type="text"
              value={form.contactPlaceholder.website}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactPlaceholder: { ...prev.contactPlaceholder, website: e.target.value },
                }))
              }
              placeholder="Contoh: https://monggol-saptosari.gunungkidulkab.go.id"
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </form>
  );
};
