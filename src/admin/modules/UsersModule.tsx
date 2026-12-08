'use client';

import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Shield, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { useVillageData } from '../../context/VillageDataContext';
import { formatPublishedDate } from '../../lib/mediaUtils';
import type { AdminUser } from '../../types/village';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import type { ToastMessage } from '../components/ToastBanner';

interface UsersModuleProps {
  onToast: (msg: ToastMessage) => void;
}

export const UsersModule: React.FC<UsersModuleProps> = ({ onToast }) => {
  const {
    authUser,
    authStatus,
    adminUsers,
    refreshAdminUsers,
    createAdminUserAccount,
    updateAdminUserAccount,
    deleteAdminUserAccount,
  } = useVillageData();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void refreshAdminUsers().catch(() => undefined);
  }, [refreshAdminUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      onToast({ type: 'error', text: 'Nama lengkap dan email admin wajib diisi.' });
      return;
    }
    if (password.length < 12) {
      onToast({ type: 'error', text: 'Kata sandi minimal 12 karakter.' });
      return;
    }

    setSaving(true);
    try {
      await createAdminUserAccount({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        password,
      });
      onToast({ type: 'success', text: 'Akun admin baru berhasil dibuat dan diaktifkan.' });
      setEmail('');
      setFullName('');
      setPassword('');
      setIsCreateOpen(false);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal membuat akun admin baru.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveName = async (user: AdminUser) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      onToast({ type: 'error', text: 'Nama lengkap tidak boleh kosong.' });
      return;
    }
    setBusyUserId(user.id);
    try {
      await updateAdminUserAccount(user.id, { fullName: trimmed });
      onToast({ type: 'success', text: 'Nama akun admin berhasil diperbarui.' });
      setEditingUserId(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui nama admin.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleActive = async (user: AdminUser) => {
    const nextActive = user.isActive === false;
    setBusyUserId(user.id);
    try {
      await updateAdminUserAccount(user.id, { isActive: nextActive });
      onToast({
        type: 'success',
        text: nextActive
          ? `Akun ${user.name} kembali diaktifkan.`
          : `Akun ${user.name} dinonaktifkan.`,
      });
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengubah status aktif admin.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminUserAccount(deleteTarget.id);
      onToast({ type: 'success', text: `Akun admin "${deleteTarget.name}" berhasil dihapus.` });
      setDeleteTarget(null);
    } catch (err) {
      onToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus akun admin.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#234B38]">Akun Admin CMS</h2>
          <p className="text-sm text-[#777D78] mt-1">
            Seluruh admin aktif memiliki kewenangan penuh yang setara (`admin`) untuk mengelola konten dan akun pengelola kalurahan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen((v) => !v)}
          disabled={!authStatus.supabaseConfigured}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto disabled:opacity-50"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      {!authStatus.supabaseConfigured && (
        <div className="bg-[#EAECE2] border border-[#252B28]/10 rounded-xl p-4 text-xs text-[#252B28]/85 leading-relaxed">
          Mode prototipe lokal sedang aktif. Penambahan dan manajemen multi-akun admin berjalan otomatis setelah Supabase Auth &amp; `SUPABASE_SERVICE_ROLE_KEY` dikonfigurasi.
        </div>
      )}

      {isCreateOpen && authStatus.supabaseConfigured && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#252B28]/15 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#252B28]/10">
            <h3 className="text-lg font-bold text-[#234B38]">Tambah Akun Admin Kalurahan</h3>
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="p-2 rounded-lg text-[#777D78] hover:bg-[#F7F6F0]"
              aria-label="Tutup form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Perangkat Sekretariat"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Email Login
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@monggol.desa.id"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#234B38] mb-1">
                Kata Sandi Awal (Min. 12 karakter)
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 12 karakter"
                className="w-full px-3.5 py-2.5 border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#252B28]/10">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 text-sm font-medium text-[#252B28]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Buat Akun Admin'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#252B28]/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#234B38]">
            <Shield className="w-4 h-4 text-[#376B4D]" aria-hidden="true" />
            <span>{adminUsers.length} Akun Admin Terdaftar</span>
          </div>
          <span className="text-xs text-[#777D78]">
            Sistem menjaga agar minimal 1 akun admin tetap aktif.
          </span>
        </div>

        {adminUsers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#777D78]">
            Belum ada daftar akun admin yang dimuat.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F6F0] text-xs font-semibold uppercase tracking-wider text-[#777D78] border-b border-[#252B28]/10">
                  <th className="py-3 px-4">Nama &amp; Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Terdaftar</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252B28]/10 text-sm">
                {adminUsers.map((user) => {
                  const isSelf = authUser?.id === user.id;
                  const isActive = user.isActive !== false;
                  const isEditing = editingUserId === user.id;

                  return (
                    <tr key={user.id} className="hover:bg-[#F7F6F0]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <div className="flex items-center gap-2 max-w-xs">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="w-full px-2.5 py-1.5 border border-[#376B4D] rounded-lg text-sm"
                            />
                            <button
                              type="button"
                              disabled={busyUserId === user.id}
                              onClick={() => void handleSaveName(user)}
                              className="p-1.5 rounded-lg bg-[#234B38] text-white"
                              aria-label="Simpan nama"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingUserId(null)}
                              className="p-1.5 rounded-lg border border-[#252B28]/15 text-[#777D78]"
                              aria-label="Batal edit nama"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <div className="font-semibold text-[#234B38] flex items-center gap-2">
                              <span>{user.name}</span>
                              {isSelf && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#EAECE2] text-[#234B38]">
                                  Anda
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#777D78]">{user.email}</div>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-[#376B4D]">admin</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-md ${
                            isActive
                              ? 'bg-[#16A34A]/10 text-[#15803D]'
                              : 'bg-[#DC2626]/10 text-[#B91C1C]'
                          }`}
                        >
                          {isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#777D78] whitespace-nowrap">
                        {formatPublishedDate(user.createdAt, 'Aktif')}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!authStatus.supabaseConfigured || busyUserId === user.id}
                            onClick={() => {
                              setEditingUserId(user.id);
                              setEditingName(user.name);
                            }}
                            className="p-2 rounded-lg text-[#234B38] hover:bg-[#EAECE2] disabled:opacity-40"
                            aria-label={`Ubah nama ${user.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={!authStatus.supabaseConfigured || busyUserId === user.id}
                            onClick={() => void handleToggleActive(user)}
                            className="p-2 rounded-lg text-[#376B4D] hover:bg-[#EAECE2] disabled:opacity-40"
                            title={isActive ? 'Nonaktifkan akun' : 'Aktifkan kembali akun'}
                            aria-label={isActive ? `Nonaktifkan ${user.name}` : `Aktifkan ${user.name}`}
                          >
                            {isActive ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={
                              !authStatus.supabaseConfigured ||
                              isSelf ||
                              busyUserId === user.id
                            }
                            onClick={() => setDeleteTarget(user)}
                            className="p-2 rounded-lg text-[#DC2626] hover:bg-[#DC2626]/10 disabled:opacity-35"
                            title={
                              isSelf
                                ? 'Anda tidak dapat menghapus akun Anda sendiri'
                                : 'Hapus akun admin'
                            }
                            aria-label={`Hapus ${user.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Akun Admin"
        itemName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
