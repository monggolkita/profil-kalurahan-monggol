'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { isSafeHttpUrl } from '../../lib/mediaUtils';
import type { Official, OfficialTier, VillageImageRef } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface OfficialsModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const TIERS: OfficialTier[] = ['Lurah', 'Sekretariat', 'Pelaksana Teknis', 'Kewilayahan'];

function createEmptyOfficial(): Omit<Official, 'id'> {
  return {
    namePlaceholder: '',
    position: '',
    tier: 'Pelaksana Teknis',
    unit: '',
    dutiesSummary: '',
    initials: '',
    displayOrder: 1,
    photo: {
      artworkTheme: 'official',
      alt: 'Foto perangkat kalurahan',
    },
    status: 'published',
    isPrototype: false,
  };
}

export const OfficialsModule: React.FC<OfficialsModuleProps> = ({ onToast }) => {
  const { adminData, createOfficial, updateOfficial, deleteOfficial, publishContent } =
    useVillageData();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<Official, 'id'>>(createEmptyOfficial());
  const formRef = useRef<Omit<Official, 'id'>>(form);
  formRef.current = form;
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Official | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.officials.filter(
      (o) =>
        !q ||
        o.namePlaceholder.toLowerCase().includes(q) ||
        o.position.toLowerCase().includes(q) ||
        o.unit.toLowerCase().includes(q)
    );
  }, [adminData.officials, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...createEmptyOfficial(),
      displayOrder: adminData.officials.length + 1,
    });
    setIsFormOpen(true);
  };

  const openEdit = (person: Official) => {
    setEditingId(person.id);
    setForm({
      namePlaceholder: person.namePlaceholder,
      position: person.position,
      tier: person.tier,
      unit: person.unit,
      dutiesSummary: person.dutiesSummary,
      initials: person.initials,
      displayOrder: person.displayOrder ?? 1,
      photo: person.photo || {
        artworkTheme: 'official',
        alt: `Foto ${person.position}`,
      },
      status: person.status || 'draft',
      isPrototype: person.isPrototype,
    });
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (person: Official) => {
    setTogglingId(person.id);
    try {
      const isLive = person.status === 'published' && !person.isPrototype;
      const nextPublish = !isLive;
      await publishContent('officials', person.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `${person.position} berhasil dipublikasikan.`
          : `${person.position} ditarik ke draf.`,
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

  const handlePhotoCommitted = async (nextPhoto: VillageImageRef) => {
    if (!editingId) return;
    try {
      await updateOfficial(editingId, {
        photo: nextPhoto.url?.trim()
          ? nextPhoto
          : {
              url: '',
              artworkTheme: 'official',
              alt: formRef.current.position.trim() || 'Foto perangkat kalurahan',
            },
      });
      onToast({
        type: 'success',
        text: nextPhoto.url?.trim()
          ? 'Foto perangkat berhasil diperbarui.'
          : 'Foto perangkat berhasil dihapus.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto perangkat.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.namePlaceholder.trim() || !current.position.trim()) {
      onToast({ type: 'error', text: 'Nama perangkat dan jabatan wajib diisi.' });
      return;
    }
    if (current.photo?.url?.trim() && !isSafeHttpUrl(current.photo.url)) {
      onToast({ type: 'error', text: 'Tautan foto harus diawali https://, http://, atau /uploads/.' });
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<Official, 'id'> = {
        ...current,
        initials: (current.initials.trim() || current.position.trim().slice(0, 2)).toUpperCase(),
        photo: current.photo?.url?.trim()
          ? current.photo
          : {
              url: '',
              artworkTheme: 'official',
              alt: current.position.trim() || 'Foto perangkat kalurahan',
            },
      };
      if (editingId) {
        await updateOfficial(editingId, payload);
        onToast({ type: 'success', text: 'Data perangkat kalurahan berhasil diperbarui.' });
      } else {
        await createOfficial(payload);
        onToast({ type: 'success', text: 'Perangkat kalurahan baru berhasil ditambahkan.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data perangkat.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteOfficial(deleteTarget.id);
      onToast({ type: 'success', text: 'Data perangkat berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus perangkat.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Pemerintahan &amp; Perangkat (SOTK)</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Kelola data Lurah, Carik, Kepala Urusan, Kepala Seksi, dan Dukuh Kalurahan Monggol.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Perangkat</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="bg-white border border-[#252B28]/15 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#252B28]/10">
            <h3 className="text-lg font-bold text-[#234B38]">
              {editingId ? 'Edit Data Perangkat' : 'Tambah Perangkat Kalurahan'}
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
                Nama Lengkap Perangkat
              </label>
              <input
                type="text"
                value={form.namePlaceholder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, namePlaceholder: e.target.value }))
                }
                placeholder="Nama lengkap perangkat..."
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Jabatan
              </label>
              <input
                type="text"
                value={form.position}
                onChange={(e) => setForm((prev) => ({ ...prev, position: e.target.value }))}
                placeholder="Contoh: Kepala Seksi Jagabaya"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Unsur Struktur (SOTK)
              </label>
              <select
                value={form.tier}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tier: e.target.value as OfficialTier }))
                }
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Unit Kerja / Padukuhan
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                placeholder="Contoh: Sekretariat Kalurahan"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Ringkasan Tugas Pokok &amp; Fungsi
            </label>
            <textarea
              rows={3}
              value={form.dutiesSummary}
              onChange={(e) => setForm((prev) => ({ ...prev, dutiesSummary: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          <ImageUploader
            label="Foto Perangkat (Opsional)"
            value={form.photo || { artworkTheme: 'official', alt: form.position }}
            onChange={(nextPhoto) => setForm((prev) => ({ ...prev, photo: nextPhoto }))}
            onMediaCommitted={editingId ? (nextPhoto) => void handlePhotoCommitted(nextPhoto) : undefined}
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
              className="px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 text-sm font-medium text-[#252B28]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Perangkat'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#252B28]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#234B38]">
            {filtered.length} Perangkat Terdaftar
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777D78] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau jabatan..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F0] border border-[#252B28]/10 rounded-lg focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F6F0] text-xs font-semibold uppercase tracking-wider text-[#777D78] border-b border-[#252B28]/10">
                <th className="py-3 px-4">Perangkat</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4">Unsur</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252B28]/10 text-sm">
              {filtered.map((person) => (
                <tr key={person.id} className="hover:bg-[#F7F6F0]/60 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {person.photo?.url ? (
                        <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                          <MediaImage image={person.photo} className="w-full h-full" />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[#EAECE2] text-[#234B38] flex items-center justify-center font-mono text-xs font-semibold shrink-0">
                          {person.initials}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-[#234B38]">{person.namePlaceholder}</div>
                        <div className="text-xs text-[#777D78]">{person.unit}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#252B28]">{person.position}</td>
                  <td className="py-3 px-4 text-xs text-[#376B4D] font-medium">{person.tier}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusPillAction
                      status={person.status}
                      isPrototype={person.isPrototype}
                      disabled={togglingId === person.id}
                      onTogglePublish={() => void handleTogglePublish(person)}
                    />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(person)}
                        className="p-2 rounded-lg text-[#234B38] hover:bg-[#EAECE2]"
                        aria-label={`Edit ${person.position}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(person)}
                        className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10"
                        aria-label={`Hapus ${person.position}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Data Perangkat"
        itemName={deleteTarget ? `${deleteTarget.position} (${deleteTarget.namePlaceholder})` : ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
