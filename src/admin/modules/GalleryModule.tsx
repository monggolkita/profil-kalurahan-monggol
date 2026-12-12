'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { isSafeHttpUrl, slugifyText } from '../../lib/mediaUtils';
import type { GalleryPhoto, VillageImageRef } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface GalleryModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const CATEGORIES: GalleryPhoto['category'][] = [
  'Kegiatan Warga',
  'Lanskap',
  'Budaya',
  'Karya Lokal',
];

function createEmptyPhoto(): Omit<GalleryPhoto, 'id'> {
  return {
    slug: '',
    title: '',
    category: 'Kegiatan Warga',
    dateLabel: new Date().toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    }),
    caption: '',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'wide',
    image: {
      alt: '',
    },
    status: 'published',
    isPrototype: false,
  };
}

export const GalleryModule: React.FC<GalleryModuleProps> = ({ onToast }) => {
  const { adminData, createGallery, updateGallery, deleteGallery, publishContent } =
    useVillageData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<GalleryPhoto, 'id'>>(createEmptyPhoto());
  const formRef = useRef(form);
  formRef.current = form;
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryPhoto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.galleryPhotos.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q)
    );
  }, [adminData.galleryPhotos, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyPhoto());
    setIsFormOpen(true);
  };

  const openEdit = (photo: GalleryPhoto) => {
    setEditingId(photo.id);
    setForm({
      slug: photo.slug || '',
      title: photo.title,
      category: photo.category,
      dateLabel: photo.dateLabel,
      caption: photo.caption,
      photographerPlaceholder: photo.photographerPlaceholder,
      aspect: photo.aspect,
      image: photo.image,
      status: photo.status || 'draft',
      isPrototype: photo.isPrototype,
    });
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (photo: GalleryPhoto) => {
    setTogglingId(photo.id);
    try {
      const isLive = photo.status === 'published' && !photo.isPrototype;
      const nextPublish = !isLive;
      await publishContent('gallery_photos', photo.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `Foto "${photo.title}" dipublikasikan.`
          : `Foto "${photo.title}" ditarik ke draf.`,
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
    if (!nextImg.url?.trim() && !nextImg.assetKey) {
      onToast({
        type: 'error',
        text: 'Foto lama dilepas dari pratinjau. Unggah atau tempel tautan foto pengganti lalu klik Perbarui Foto.',
      });
      return;
    }
    try {
      await updateGallery(editingId, {
        image: {
          ...nextImg,
          alt: nextImg.alt.trim() || formRef.current.title.trim(),
        },
      });
      onToast({
        type: 'success',
        text: 'Foto galeri langsung tersimpan dan diterapkan.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto galeri.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.title.trim()) {
      onToast({ type: 'error', text: 'Judul foto wajib diisi.' });
      return;
    }
    if (!current.image.url && !current.image.assetKey) {
      onToast({ type: 'error', text: 'Silakan unggah foto atau masukkan tautan gambar terlebih dahulu.' });
      return;
    }
    if (current.image.url?.trim() && !isSafeHttpUrl(current.image.url)) {
      onToast({ type: 'error', text: 'Tautan gambar harus diawali https://, http://, atau /uploads/.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<GalleryPhoto, 'id'> = {
        ...current,
        slug: current.slug?.trim() || slugifyText(current.title),
        image: {
          ...current.image,
          alt: current.image.alt.trim() || current.title.trim(),
        },
      };
      if (editingId) {
        await updateGallery(editingId, payload);
        onToast({ type: 'success', text: 'Foto galeri berhasil diperbarui.' });
      } else {
        await createGallery(payload);
        onToast({ type: 'success', text: 'Foto baru berhasil ditambahkan ke galeri.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto galeri.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGallery(deleteTarget.id);
      onToast({ type: 'success', text: 'Foto galeri berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus foto.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Galeri Dokumentasi</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Unggah, perbarui, atau hapus dokumentasi visual kegiatan masyarakat Kalurahan Monggol.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Unggah Foto Baru</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#252B28]/15 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#252B28]/10">
            <h3 className="text-lg font-bold text-[#234B38]">
              {editingId ? 'Edit Foto Galeri' : 'Tambah Foto ke Galeri'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 rounded-lg text-[#777D78] hover:bg-[#F7F6F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ImageUploader
            label="Berkas Foto Dokumentasi"
            value={form.image}
            onChange={(nextImg) => setForm((prev) => ({ ...prev, image: nextImg }))}
            onMediaCommitted={editingId ? (nextImg) => void handleImageCommitted(nextImg) : undefined}
            onUploadingChange={setUploadingImage}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Judul Foto
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Contoh: Kegiatan Bersih Desa Padukuhan"
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Kategori Dokumentasi
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as GalleryPhoto['category'],
                  }))
                }
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Tanggal / Keterangan Waktu
              </label>
              <input
                type="text"
                value={form.dateLabel}
                onChange={(e) => setForm((prev) => ({ ...prev, dateLabel: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Sumber / Fotografer
              </label>
              <input
                type="text"
                value={form.photographerPlaceholder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, photographerPlaceholder: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Deskripsi Singkat Foto
            </label>
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
              placeholder="Penjelasan singkat momen atau lokasi foto..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>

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
              className="px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 text-sm font-medium text-[#252B28]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Perbarui Foto' : 'Simpan ke Galeri'}
            </button>
          </div>
        </form>
      )}

      {/* Pencarian & Grid Foto */}
      <div className="bg-white border border-[#252B28]/10 rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#234B38]">
            {filtered.length} Foto Tersimpan
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777D78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau kategori..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F0] border border-[#252B28]/10 rounded-lg focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((photo) => (
            <div
              key={photo.id}
              className="border border-[#252B28]/10 rounded-xl overflow-hidden flex flex-col justify-between bg-[#F7F6F0]/40"
            >
              <div>
                <div className="aspect-[4/3]">
                  <MediaImage image={photo.image} className="w-full h-full" />
                </div>
                <div className="p-4">
                  <div className="text-xs font-semibold text-[#376B4D]">
                    {photo.category} · {photo.dateLabel}
                  </div>
                  <h4 className="text-sm font-bold text-[#234B38] mt-1 line-clamp-1">
                    {photo.title}
                  </h4>
                  <p className="text-xs text-[#777D78] mt-1 line-clamp-2">{photo.caption}</p>
                </div>
              </div>
              <div className="px-4 py-2.5 border-t border-[#252B28]/10 bg-white flex items-center justify-between gap-2">
                <StatusPillAction
                  status={photo.status}
                  isPrototype={photo.isPrototype}
                  disabled={togglingId === photo.id}
                  onTogglePublish={() => void handleTogglePublish(photo)}
                />
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(photo)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#234B38] hover:bg-[#EAECE2]"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(photo)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Foto Galeri"
        itemName={deleteTarget?.title || ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
