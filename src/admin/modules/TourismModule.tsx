'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { isSafeHttpUrl, slugifyText } from '../../lib/mediaUtils';
import type { TourismSpot, VillageImageRef } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface TourismModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const CATEGORIES: TourismSpot['category'][] = [
  'Wisata Alam',
  'Budaya & Tradisi',
  'Ruang Komunitas',
];

function createEmptyTourism(): Omit<TourismSpot, 'id'> {
  return {
    slug: '',
    category: 'Wisata Alam',
    title: '',
    locationLabel: 'Kalurahan Monggol · Saptosari',
    mapsUrl: '',
    shortDescription: '',
    editorialNarrative: '',
    highlights: [],
    bestVisitTime: 'Pagi / Sore hari',
    image: {
      artworkTheme: 'tourism',
      alt: 'Objek wisata dan budaya Kalurahan Monggol',
    },
    status: 'published',
    isPrototype: false,
  };
}

export const TourismModule: React.FC<TourismModuleProps> = ({ onToast }) => {
  const { adminData, createTourism, updateTourism, deleteTourism, publishContent } =
    useVillageData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<TourismSpot, 'id'>>(createEmptyTourism());
  const formRef = useRef(form);
  formRef.current = form;
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TourismSpot | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.tourismSpots.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [adminData.tourismSpots, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyTourism());
    setHighlightsText('');
    setIsFormOpen(true);
  };

  const openEdit = (spot: TourismSpot) => {
    setEditingId(spot.id);
    setForm({
      slug: spot.slug,
      category: spot.category,
      title: spot.title,
      locationLabel: spot.locationLabel,
      mapsUrl: spot.mapsUrl || '',
      shortDescription: spot.shortDescription,
      editorialNarrative: spot.editorialNarrative,
      highlights: spot.highlights,
      bestVisitTime: spot.bestVisitTime,
      image: spot.image,
      status: spot.status || 'draft',
      isPrototype: spot.isPrototype,
    });
    setHighlightsText(spot.highlights.join('\n'));
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (spot: TourismSpot) => {
    setTogglingId(spot.id);
    try {
      const isLive = spot.status === 'published' && !spot.isPrototype;
      const nextPublish = !isLive;
      await publishContent('tourism_spots', spot.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `Objek "${spot.title}" dipublikasikan.`
          : `Objek "${spot.title}" ditarik ke draf.`,
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengubah status publikasi.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleImageCommitted = async (nextImg: VillageImageRef) => {
    if (!editingId) return;
    try {
      await updateTourism(editingId, { image: nextImg });
      onToast({
        type: 'success',
        text: 'Foto wisata & budaya langsung tersimpan dan diterapkan.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto wisata.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.title.trim()) {
      onToast({ type: 'error', text: 'Nama lokasi wisata atau budaya wajib diisi.' });
      return;
    }
    if (current.mapsUrl && !isSafeHttpUrl(current.mapsUrl)) {
      onToast({ type: 'error', text: 'Tautan Google Maps harus diawali https:// atau http://.' });
      return;
    }
    if (current.image?.url?.trim() && !isSafeHttpUrl(current.image.url)) {
      onToast({ type: 'error', text: 'Tautan gambar harus diawali https://, http://, atau /.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<TourismSpot, 'id'> = {
        ...current,
        slug: current.slug || slugifyText(current.title),
        highlights: highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await updateTourism(editingId, payload);
        onToast({ type: 'success', text: 'Data wisata & budaya berhasil diperbarui.' });
      } else {
        await createTourism(payload);
        onToast({ type: 'success', text: 'Objek wisata & budaya baru berhasil ditambahkan.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data wisata.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTourism(deleteTarget.id);
      onToast({ type: 'success', text: 'Data wisata berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus data wisata.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Wisata &amp; Budaya</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Kelola daftar daya tarik wisata alam, kegiatan tradisi budaya, foto, serta tautan Google Maps.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Objek Wisata</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#252B28]/15 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#252B28]/10">
            <h3 className="text-lg font-bold text-[#234B38]">
              {editingId ? 'Edit Wisata & Budaya' : 'Tambah Wisata & Budaya'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 rounded-lg text-[#777D78] hover:bg-[#F7F6F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Nama Lokasi / Kegiatan Budaya
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">Kategori</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as TourismSpot['category'],
                  }))
                }
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">Label Lokasi</label>
              <input
                type="text"
                value={form.locationLabel}
                onChange={(e) => setForm((prev) => ({ ...prev, locationLabel: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Tautan Google Maps (Opsional)
              </label>
              <input
                type="url"
                value={form.mapsUrl || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, mapsUrl: e.target.value }))}
                placeholder="https://maps.google.com/?q=..."
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Deskripsi Singkat</label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Narasi Lengkap</label>
            <textarea
              rows={4}
              value={form.editorialNarrative}
              onChange={(e) => setForm((prev) => ({ ...prev, editorialNarrative: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Daya Tarik Utama (Satu poin per baris)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Waktu Kunjungan Disarankan
              </label>
              <input
                type="text"
                value={form.bestVisitTime}
                onChange={(e) => setForm((prev) => ({ ...prev, bestVisitTime: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>
          </div>

          <ImageUploader
            label="Foto Wisata / Budaya"
            value={form.image}
            onChange={(nextImg) => setForm((prev) => ({ ...prev, image: nextImg }))}
            onMediaCommitted={editingId ? (nextImg) => void handleImageCommitted(nextImg) : undefined}
            onUploadingChange={setUploadingImage}
          />

          <PublishFormControls
            status={form.status || 'draft'}
            isPrototype={form.isPrototype}
            onStatusChange={(next) => setForm((prev) => ({ ...prev, status: next }))}
            onPrototypeChange={(next) => setForm((prev) => ({ ...prev, isPrototype: next }))}
          />

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#252B28]/10">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Wisata'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#252B28]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[#234B38]">{filtered.length} Objek Wisata &amp; Budaya</span>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777D78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari lokasi atau kategori..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F0] border border-[#252B28]/10 rounded-lg focus:outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-[#252B28]/10">
          {filtered.map((spot) => (
            <div key={spot.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
                  <MediaImage image={spot.image} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#376B4D]">{spot.category}</div>
                  <div className="text-sm font-bold text-[#234B38] truncate">{spot.title}</div>
                  <div className="text-xs text-[#777D78] truncate">{spot.locationLabel}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusPillAction
                  status={spot.status}
                  isPrototype={spot.isPrototype}
                  disabled={togglingId === spot.id}
                  onTogglePublish={() => void handleTogglePublish(spot)}
                />
                <button
                  type="button"
                  onClick={() => openEdit(spot)}
                  className="p-2 rounded-lg text-[#234B38] hover:bg-[#EAECE2]"
                  aria-label={`Edit ${spot.title}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(spot)}
                  className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                  aria-label={`Hapus ${spot.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Objek Wisata"
        itemName={deleteTarget?.title || ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
