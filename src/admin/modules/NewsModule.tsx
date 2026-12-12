'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import { formatPublishedDate, isSafeHttpUrl, slugifyText } from '../../lib/mediaUtils';
import type {
  NewsArticle,
  NewsCategory,
  NewsKind,
  PublishStatus,
  VillageImageRef,
} from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ImageUploader } from '../components/ImageUploader';
import { PublishFormControls, StatusPillAction } from '../components/PublishBadgeControl';
import type { ToastMessage } from '../components/ToastBanner';

interface NewsModuleProps {
  onToast: (msg: ToastMessage) => void;
}

const CATEGORIES: NewsCategory[] = [
  'Kemasyarakatan',
  'Pelayanan Publik',
  'Pertanian',
  'Budaya',
  'Pemerintahan',
];

function createEmptyNewsDraft(): Omit<NewsArticle, 'id'> {
  return {
    slug: '',
    kind: 'Berita',
    title: '',
    category: 'Kemasyarakatan',
    publishedAt: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    readTime: '3 menit baca',
    authorPlaceholder: 'Admin Kalurahan Monggol',
    excerpt: '',
    content: [''],
    status: 'published',
    featured: false,
    image: {
      artworkTheme: 'community',
      alt: 'Dokumentasi kegiatan Kalurahan Monggol',
    },
    isPrototype: false,
  };
}

export const NewsModule: React.FC<NewsModuleProps> = ({ onToast }) => {
  const { adminData, createNews, updateNews, deleteNews, publishContent } = useVillageData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<NewsArticle, 'id'>>(createEmptyNewsDraft());
  const formRef = useRef(form);
  formRef.current = form;
  const [contentText, setContentText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [previewArticle, setPreviewArticle] = useState<Omit<NewsArticle, 'id'> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminData.news.filter((item) => {
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [adminData.news, search, statusFilter]);

  const openCreate = () => {
    const empty = createEmptyNewsDraft();
    setEditingId(null);
    setForm(empty);
    setContentText('');
    setIsFormOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setEditingId(article.id);
    setForm({
      slug: article.slug,
      kind: article.kind || 'Berita',
      title: article.title,
      category: article.category,
      publishedAt: article.publishedAt,
      publishedTimestamp: article.publishedTimestamp,
      readTime: article.readTime,
      authorPlaceholder: article.authorPlaceholder,
      excerpt: article.excerpt,
      content: article.content,
      status: article.status || 'published',
      featured: article.featured,
      image: article.image,
      isPrototype: article.isPrototype,
    });
    setContentText(article.content.join('\n\n'));
    setIsFormOpen(true);
  };

  const handleTogglePublish = async (item: NewsArticle) => {
    setTogglingId(item.id);
    try {
      const isLive = item.status === 'published' && !item.isPrototype;
      const nextPublish = !isLive;
      await publishContent('news_articles', item.id, nextPublish, nextPublish);
      onToast({
        type: 'success',
        text: nextPublish
          ? `Berita "${item.title}" diterbitkan.`
          : `Berita "${item.title}" ditarik ke draf.`,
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

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: editingId ? prev.slug : slugifyText(val),
    }));
  };

  const handleImageCommitted = async (nextImg: VillageImageRef) => {
    if (!editingId) return;
    try {
      await updateNews(editingId, { image: nextImg });
      onToast({
        type: 'success',
        text: 'Foto thumbnail berita langsung tersimpan dan diterapkan.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto thumbnail berita.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const current = formRef.current;
    if (!current.title.trim()) {
      onToast({ type: 'error', text: 'Judul berita atau pengumuman wajib diisi.' });
      return;
    }
    if (current.image?.url?.trim() && !isSafeHttpUrl(current.image.url)) {
      onToast({ type: 'error', text: 'Tautan gambar harus diawali https://, http://, atau /.' });
      return;
    }

    const paragraphs = contentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const payload: Omit<NewsArticle, 'id'> = {
      ...current,
      slug: current.slug.trim() || slugifyText(current.title),
      content: paragraphs.length > 0 ? paragraphs : [current.excerpt.trim() || current.title.trim()],
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateNews(editingId, payload);
        onToast({ type: 'success', text: 'Perubahan berita berhasil disimpan.' });
      } else {
        await createNews(payload);
        onToast({ type: 'success', text: 'Berita baru berhasil ditambahkan.' });
      }
      setIsFormOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan berita.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNews(deleteTarget.id);
      onToast({ type: 'success', text: 'Berita berhasil dihapus.' });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus berita.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Berita &amp; Pengumuman</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Kelola berita kegiatan dan pengumuman resmi dengan status Draf atau Dipublikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Berita</span>
        </button>
      </div>

      {/* Form Tambah / Edit */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#252B28]/15 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#252B28]/10">
            <h3 className="text-lg font-bold text-[#234B38]">
              {editingId ? 'Edit Berita / Pengumuman' : 'Tulis Berita / Pengumuman Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-2 rounded-lg text-[#777D78] hover:text-[#252B28] hover:bg-[#F7F6F0]"
              aria-label="Tutup form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Judul Berita / Pengumuman
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Musyawarah Padukuhan Persiapan Musim Tanam"
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Slug URL Otomatis
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: slugifyText(e.target.value) }))}
                placeholder="musyawarah-padukuhan-persiapan"
                className="w-full px-3.5 py-2.5 bg-[#F7F6F0] border border-[#252B28]/15 rounded-lg text-xs font-mono focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#234B38] mb-1">
                  Jenis
                </label>
                <select
                  value={form.kind}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, kind: e.target.value as NewsKind }))
                  }
                  className="w-full px-3 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                >
                  <option value="Berita">Berita</option>
                  <option value="Pengumuman">Pengumuman</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#234B38] mb-1">
                  Kategori
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value as NewsCategory }))
                  }
                  className="w-full px-3 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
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
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Label Tanggal Tampilan
              </label>
              <input
                type="text"
                value={form.publishedAt}
                onChange={(e) => setForm((prev) => ({ ...prev, publishedAt: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#234B38] mb-1">
                  Tanggal Terbit Resmi (Opsional)
                </label>
                <input
                  type="date"
                  value={
                    form.publishedTimestamp ? form.publishedTimestamp.slice(0, 10) : ''
                  }
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      publishedTimestamp: e.target.value
                        ? `${e.target.value}T08:00:00+07:00`
                        : undefined,
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#234B38] mb-1">
                  Penulis / Sumber
                </label>
                <input
                  type="text"
                  value={form.authorPlaceholder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, authorPlaceholder: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <PublishFormControls
            status={form.status}
            isPrototype={form.isPrototype}
            onStatusChange={(next) => setForm((prev) => ({ ...prev, status: next }))}
            onPrototypeChange={(next) => setForm((prev) => ({ ...prev, isPrototype: next }))}
          />

          <ImageUploader
            label="Thumbnail Berita"
            value={form.image}
            onChange={(nextImg) => setForm((prev) => ({ ...prev, image: nextImg }))}
            onMediaCommitted={editingId ? (nextImg) => void handleImageCommitted(nextImg) : undefined}
            onUploadingChange={setUploadingImage}
          />

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Keterangan / Caption Foto Thumbnail (Opsional)
            </label>
            <input
              type="text"
              value={form.image.caption || ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  image: { ...prev.image, caption: e.target.value },
                }))
              }
              placeholder="Contoh: Warga bergotong royong membersihkan saluran air padukuhan"
              className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Ringkasan Singkat (Excerpt)
            </label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Ringkasan 1-2 kalimat yang tampil di kartu berita..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#234B38] mb-1">
              Isi Berita (Pisahkan paragraf dengan baris kosong)
            </label>
            <textarea
              rows={6}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Tulis isi lengkap berita atau pengumuman di sini..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm leading-relaxed focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#252B28]/10">
            <button
              type="button"
              onClick={() =>
                setPreviewArticle({
                  ...form,
                  content: contentText
                    .split(/\n{2,}/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/20 text-sm font-medium text-[#234B38] hover:bg-[#F7F6F0]"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Pratinjau Konten</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 text-sm font-medium text-[#252B28] hover:bg-[#F7F6F0]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="px-5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Berita'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Tabel Data */}
      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#252B28]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'all', label: 'Semua' },
                { key: 'published', label: 'Dipublikasikan' },
                { key: 'draft', label: 'Draf' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === tab.key
                    ? 'bg-[#234B38] text-white'
                    : 'bg-[#F7F6F0] text-[#252B28] hover:bg-[#EAECE2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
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

        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#234B38]">Belum ada berita yang cocok.</p>
            <p className="text-xs text-[#777D78] mt-1">
              Tambahkan berita baru atau ubah kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F6F0] text-xs font-semibold uppercase tracking-wider text-[#777D78] border-b border-[#252B28]/10">
                  <th className="py-3 px-4">Judul &amp; Jenis</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252B28]/10 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F6F0]/60 transition-colors">
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-semibold text-[#234B38] line-clamp-1">{item.title}</div>
                      <div className="text-xs text-[#777D78] mt-0.5">
                        {item.kind || 'Berita'} · /{item.slug}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#252B28] whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#777D78] whitespace-nowrap">
                      {formatPublishedDate(item.publishedTimestamp, item.publishedAt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusPillAction
                        status={item.status}
                        isPrototype={item.isPrototype}
                        disabled={togglingId === item.id}
                        onTogglePublish={() => void handleTogglePublish(item)}
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-lg text-[#234B38] hover:bg-[#EAECE2] transition-colors"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10 transition-colors"
                          aria-label={`Hapus ${item.title}`}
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
        )}
      </div>

      {/* Modal Pratinjau Konten Sebelum Publikasi */}
      {previewArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#252B28]/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewArticle(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#252B28]/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#376B4D]">
                Pratinjau Tampilan Publik ({previewArticle.status === 'published' ? 'Dipublikasikan' : 'Draf'})
              </span>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="p-1.5 rounded-lg text-[#777D78] hover:bg-[#F7F6F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div className="text-xs text-[#777D78]">
                {previewArticle.category} ·{' '}
                {formatPublishedDate(previewArticle.publishedTimestamp, previewArticle.publishedAt)}
              </div>
              <h3 className="text-2xl font-bold text-[#234B38]">{previewArticle.title}</h3>
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#252B28]/10">
                <MediaImage image={previewArticle.image} className="w-full h-full" />
              </div>
              <p className="font-medium text-[#234B38]">{previewArticle.excerpt}</p>
              <div className="space-y-3 text-sm text-[#252B28]/85 leading-relaxed">
                {previewArticle.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Berita / Pengumuman"
        itemName={deleteTarget?.title || ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
