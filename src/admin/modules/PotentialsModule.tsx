'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { isSafeHttpUrl, slugifyText } from '../../lib/mediaUtils';
import type { PotentialCategory, VillageImageRef, VillagePotential } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface PotentialsModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const CATEGORIES: PotentialCategory[] = [
  'Pertanian',
  'Peternakan',
  'UMKM',
  'Ekonomi Kreatif',
  'Lingkungan',
  'Potensi Masyarakat',
];

function createEmptyPotential(): Omit<VillagePotential, 'id'> {
  return {
    slug: '',
    category: 'Pertanian',
    title: '',
    shortDescription: '',
    fullDescription: '',
    highlights: [],
    locationNote: 'Kalurahan Monggol, Saptosari',
    image: {
      artworkTheme: 'agriculture',
      alt: 'Potensi lokal Kalurahan Monggol',
    },
    status: 'published',
    isPrototype: false,
  };
}

export const PotentialsModule: React.FC<PotentialsModuleProps> = ({ onToast }) => {
  const { adminData, createPotential, updatePotential, deletePotential, publishContent } =
    useVillageData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<VillagePotential, 'id'>>(createEmptyPotential());
  const formRef = useRef(form);
  formRef.current = form;
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VillagePotential | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.potentials.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [adminData.potentials, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyPotential());
    setHighlightsText('');
    setIsFormOpen(true);
  };

  const openEdit = (item: VillagePotential) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug,
      category: item.category,
      title: item.title,
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      highlights: item.highlights,
      locationNote: item.locationNote,
      image: item.image,
      status: item.status || 'draft',
      isPrototype: item.isPrototype,
    });
    setHighlightsText(item.highlights.join('\n'));
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (item: VillagePotential) => {
    setTogglingId(item.id);
    try {
      const isLive = item.status === 'published' && !item.isPrototype;
      const nextPublish = !isLive;
      await publishContent('potentials', item.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `Potensi "${item.title}" dipublikasikan.`
          : `Potensi "${item.title}" ditarik ke draf.`,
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
      await updatePotential(editingId, { image: nextImg });
      onToast({
        type: 'success',
        text: 'Foto potensi langsung tersimpan dan diterapkan.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto potensi.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.title.trim()) {
      onToast({ type: 'error', text: 'Judul potensi wajib diisi.' });
      return;
    }
    if (current.image?.url?.trim() && !isSafeHttpUrl(current.image.url)) {
      onToast({ type: 'error', text: 'Tautan gambar harus diawali https://, http://, atau /.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<VillagePotential, 'id'> = {
        ...current,
        slug: current.slug || slugifyText(current.title),
        highlights: highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await updatePotential(editingId, payload);
        onToast({ type: 'success', text: 'Data potensi berhasil diperbarui.' });
      } else {
        await createPotential(payload);
        onToast({ type: 'success', text: 'Potensi kalurahan baru berhasil ditambahkan.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan potensi.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePotential(deleteTarget.id);
      onToast({ type: 'success', text: 'Potensi kalurahan berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus potensi.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Potensi Kalurahan</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Kelola informasi potensi pertanian, peternakan, ekonomi lokal, lingkungan, dan masyarakat.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Potensi</span>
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
              {editingId ? 'Edit Potensi Lokal' : 'Tambah Potensi Lokal'}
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
              <label className="block text-sm font-semibold text-[#234B38] mb-1">Judul Potensi</label>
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
                    category: e.target.value as PotentialCategory,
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
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Keterangan Lokasi / Wilayah</label>
            <input
              type="text"
              value={form.locationNote}
              onChange={(e) => setForm((prev) => ({ ...prev, locationNote: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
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
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Deskripsi Lengkap</label>
            <textarea
              rows={4}
              value={form.fullDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, fullDescription: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Poin Unggulan (Satu poin per baris)
            </label>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <ImageUploader
            label="Foto Potensi"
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
              {saving ? 'Menyimpan...' : 'Simpan Potensi'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#252B28]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[#234B38]">{filtered.length} Potensi</span>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777D78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari potensi..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F0] border border-[#252B28]/10 rounded-lg focus:outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-[#252B28]/10">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
                  <MediaImage image={item.image} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#376B4D]">{item.category}</div>
                  <div className="text-sm font-bold text-[#234B38] truncate">{item.title}</div>
                  <div className="text-xs text-[#777D78] truncate">{item.locationNote}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusPillAction
                  status={item.status}
                  isPrototype={item.isPrototype}
                  disabled={togglingId === item.id}
                  onTogglePublish={() => void handleTogglePublish(item)}
                />
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-2 rounded-lg text-[#234B38] hover:bg-[#EAECE2]"
                  aria-label={`Edit ${item.title}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                  aria-label={`Hapus ${item.title}`}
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
        title="Hapus Data Potensi"
        itemName={deleteTarget?.title || ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
