'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { REAL_MONGGOL_PADUKUHAN } from '../../data/monggolData';
import { isSafeHttpUrl, slugifyText } from '../../lib/mediaUtils';
import type { UmkmProduct, VillageImageRef } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface UmkmModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const CATEGORIES: UmkmProduct['category'][] = [
  'Pangan Olahan',
  'Kerajinan',
  'Wastra & Batik',
  'Hasil Bumi',
];

function createEmptyUmkm(): Omit<UmkmProduct, 'id'> {
  return {
    slug: '',
    name: '',
    businessNamePlaceholder: '',
    category: 'Pangan Olahan',
    shortDescription: '',
    story: '',
    availabilityNote: 'Tersedia di pelaku usaha setempat',
    contactInfo: '',
    locationAddress: 'Kalurahan Monggol, Saptosari',
    padukuhanId: '',
    image: {
      artworkTheme: 'product',
      alt: 'Produk UMKM Kalurahan Monggol',
    },
    status: 'published',
    isPrototype: false,
  };
}

export const UmkmModule: React.FC<UmkmModuleProps> = ({ onToast }) => {
  const { adminData, createUmkm, updateUmkm, deleteUmkm, publishContent } = useVillageData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<UmkmProduct, 'id'>>(createEmptyUmkm());
  const formRef = useRef(form);
  formRef.current = form;
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UmkmProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const padukuhanOptions = useMemo(
    () =>
      adminData.infographics.padukuhanList.length > 0
        ? adminData.infographics.padukuhanList
        : REAL_MONGGOL_PADUKUHAN,
    [adminData.infographics.padukuhanList]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.umkmProducts.filter(
      (u) =>
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.businessNamePlaceholder.toLowerCase().includes(q) ||
        u.category.toLowerCase().includes(q)
    );
  }, [adminData.umkmProducts, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyUmkm());
    setIsFormOpen(true);
  };

  const openEdit = (item: UmkmProduct) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug || '',
      name: item.name,
      businessNamePlaceholder: item.businessNamePlaceholder,
      category: item.category,
      shortDescription: item.shortDescription,
      story: item.story,
      availabilityNote: item.availabilityNote,
      contactInfo: item.contactInfo || '',
      locationAddress: item.locationAddress || '',
      padukuhanId: item.padukuhanId || '',
      image: item.image,
      status: item.status || 'draft',
      isPrototype: item.isPrototype,
    });
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (item: UmkmProduct) => {
    setTogglingId(item.id);
    try {
      const isLive = item.status === 'published' && !item.isPrototype;
      const nextPublish = !isLive;
      await publishContent('umkm_products', item.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `Produk "${item.name}" dipublikasikan.`
          : `Produk "${item.name}" ditarik ke draf.`,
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
      await updateUmkm(editingId, { image: nextImg });
      onToast({
        type: 'success',
        text: 'Foto produk UMKM langsung tersimpan dan diterapkan.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto produk UMKM.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.name.trim() || !current.businessNamePlaceholder.trim()) {
      onToast({ type: 'error', text: 'Nama produk dan nama usaha wajib diisi.' });
      return;
    }
    if (current.image?.url?.trim() && !isSafeHttpUrl(current.image.url)) {
      onToast({ type: 'error', text: 'Tautan gambar harus diawali https://, http://, atau /.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<UmkmProduct, 'id'> = {
        ...current,
        slug: current.slug?.trim() || slugifyText(current.name),
        padukuhanId: current.padukuhanId || undefined,
      };
      if (editingId) {
        await updateUmkm(editingId, payload);
        onToast({ type: 'success', text: 'Data UMKM berhasil diperbarui.' });
      } else {
        await createUmkm(payload);
        onToast({ type: 'success', text: 'Usaha UMKM baru berhasil ditambahkan.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data UMKM.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUmkm(deleteTarget.id);
      onToast({ type: 'success', text: 'Data UMKM berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus data UMKM.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">UMKM &amp; Produk Lokal</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Kelola etalase produk karya masyarakat beserta kontak dan lokasi pelaku usaha.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Produk UMKM</span>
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
              {editingId ? 'Edit Data UMKM' : 'Tambah Usaha / Produk UMKM'}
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
              <label className="block text-sm font-semibold text-[#234B38] mb-1">Nama Produk</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Nama Usaha / Kelompok
              </label>
              <input
                type="text"
                value={form.businessNamePlaceholder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, businessNamePlaceholder: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">Kategori Usaha</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as UmkmProduct['category'],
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
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Informasi Kontak (WhatsApp / Telepon)
              </label>
              <input
                type="text"
                value={form.contactInfo || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, contactInfo: e.target.value }))}
                placeholder="Contoh: 0812-xxxx-xxxx"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Alamat / Lokasi Usaha
              </label>
              <input
                type="text"
                value={form.locationAddress || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, locationAddress: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Padukuhan Asal (Opsional)
              </label>
              <select
                value={form.padukuhanId || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, padukuhanId: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm"
              >
                <option value="">-- Tidak dipilih --</option>
                {padukuhanOptions.map((pad) => (
                  <option key={pad.id} value={pad.id}>
                    {pad.namePlaceholder}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">Deskripsi Produk</label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Cerita Proses Produksi &amp; Keunggulan
            </label>
            <textarea
              rows={3}
              value={form.story}
              onChange={(e) => setForm((prev) => ({ ...prev, story: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm"
            />
          </div>

          <ImageUploader
            label="Foto Produk UMKM"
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
              {saving ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#252B28]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[#234B38]">{filtered.length} Produk UMKM</span>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777D78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk atau usaha..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F0] border border-[#252B28]/10 rounded-lg focus:outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-[#252B28]/10">
          {filtered.map((item) => {
            const padukuhanName = padukuhanOptions.find(
              (p) => p.id === item.padukuhanId || p.slug === item.padukuhanId
            )?.namePlaceholder;
            return (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
                  <MediaImage image={item.image} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#376B4D]">
                    {item.category}
                    {padukuhanName ? ` · ${padukuhanName}` : ''}
                  </div>
                  <div className="text-sm font-bold text-[#234B38] truncate">{item.name}</div>
                  <div className="text-xs text-[#777D78] truncate">
                    {item.businessNamePlaceholder} · {item.contactInfo || 'Kontak belum diisi'}
                  </div>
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
                  aria-label={`Edit ${item.name}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                  aria-label={`Hapus ${item.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Data UMKM"
        itemName={deleteTarget?.name || ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
