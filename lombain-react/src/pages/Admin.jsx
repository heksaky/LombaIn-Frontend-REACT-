import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const kategoriOptions = ['sains', 'seni', 'teknologi', 'olahraga', 'bisnis'];
const targetOptions   = ['SMA', 'Mahasiswa', 'Umum'];
const warnaOptions    = [
  { warna: '#EEEEFF', teks: '#E74C3C', label: 'Merah' },
  { warna: '#FFF5E6', teks: '#E67E22', label: 'Oranye' },
  { warna: '#E8F5E9', teks: '#27AE60', label: 'Hijau' },
  { warna: '#EEF2FF', teks: '#4A2F9E', label: 'Ungu' },
  { warna: '#FFF9E6', teks: '#D4880D', label: 'Kuning' },
  { warna: '#FFE8E8', teks: '#C0392B', label: 'Merah Muda' },
];

const emptyForm = {
  nama: '', deskripsi: '', kategori: 'sains', singkatan: '',
  warna: '#EEF2FF', teks_warna: '#4A2F9E', gratis: true,
  penyelenggara: '', deadline: '', link_daftar: '', target: 'SMA',
};

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lombas, setLombas]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editId, setEditId]       = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [saving, setSaving]       = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg]   = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Cek apakah user adalah admin
  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user]);

  // Fetch semua lomba
  const fetchLombas = () => {
    setLoading(true);
    api.get('/admin/lombas')
      .then(res => {
        setLombas(res.data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchLombas();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleWarna = (warna, teks) => {
    setForm(prev => ({ ...prev, warna, teks_warna: teks }));
  };

  const handleEdit = (lomba) => {
    setEditId(lomba.id);
    setForm({
      nama:          lomba.nama,
      deskripsi:     lomba.deskripsi,
      kategori:      lomba.kategori,
      singkatan:     lomba.singkatan,
      warna:         lomba.warna,
      teks_warna:    lomba.teks_warna,
      gratis:        lomba.gratis,
      penyelenggara: lomba.penyelenggara || '',
      deadline:      lomba.deadline ? lomba.deadline.substring(0, 10) : '',
      link_daftar:   lomba.link_daftar || '',
      target:        lomba.target || 'SMA',
    });
    setShowForm(true);
    setSuccessMsg('');
    setErrorMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTambah = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
    setSuccessMsg('');
    setErrorMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      if (editId) {
        await api.put(`/admin/lombas/${editId}`, form);
        setSuccessMsg('Lomba berhasil diupdate! ✅');
      } else {
        await api.post('/admin/lombas', form);
        setSuccessMsg('Lomba berhasil ditambahkan! ✅');
      }
      setShowForm(false);
      setEditId(null);
      setForm(emptyForm);
      fetchLombas();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setErrorMsg(Object.values(errors)[0][0]);
      } else {
        setErrorMsg(err.response?.data?.message || 'Terjadi kesalahan');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/lombas/${id}`);
      setDeleteConfirm(null);
      setSuccessMsg('Lomba berhasil dihapus! ✅');
      fetchLombas();
    } catch {
      setErrorMsg('Gagal menghapus lomba');
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F2F0FA', fontFamily: 'Nunito, sans-serif' }}>

      {/* HEADER */}
      <header style={{ backgroundColor: '#2D1B69', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigate('/dashboard')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, fontFamily: 'inherit' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Kembali
          </button>
          <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255,255,255,0.2)' }}/>
          <span style={{ fontWeight: 900, fontSize: 18, color: 'white' }}>
            ⚙️ Admin Panel
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, backgroundColor: '#F5A623', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2D1B69" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
          </div>
          <span style={{ color: 'white', fontWeight: 800, fontSize: 14 }}>{user?.name}</span>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px' }}>

        {/* Success/Error Message */}
        {successMsg && (
          <div style={{ backgroundColor: '#e0ffe0', color: '#27ae60', borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontWeight: 700, fontSize: 14 }}>
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ backgroundColor: '#ffe0e0', color: '#c0392b', borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontWeight: 700, fontSize: 14 }}>
            {errorMsg}
          </div>
        )}

        {/* FORM TAMBAH/EDIT */}
        {showForm && (
          <div style={{ backgroundColor: 'white', borderRadius: 20, padding: 24, marginBottom: 24, boxShadow: '0 4px 20px rgba(45,27,105,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontWeight: 900, fontSize: 18, color: '#2D1B69' }}>
                {editId ? '✏️ Edit Lomba' : '➕ Tambah Lomba Baru'}
              </h2>
              <button onClick={() => { setShowForm(false); setEditId(null); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#AAA', fontSize: 20 }}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

                {/* Nama */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Nama Lomba *</label>
                  <input name="nama" value={form.nama} onChange={handleChange} required
                    placeholder="Contoh: Olimpiade Sains Nasional"
                    style={inputStyle}/>
                </div>

                {/* Deskripsi */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Deskripsi *</label>
                  <textarea name="deskripsi" value={form.deskripsi} onChange={handleChange} required
                    placeholder="Deskripsi lomba..." rows={3}
                    style={{ ...inputStyle, resize: 'vertical' }}/>
                </div>

                {/* Kategori */}
                <div>
                  <label style={labelStyle}>Kategori *</label>
                  <select name="kategori" value={form.kategori} onChange={handleChange} style={inputStyle}>
                    {kategoriOptions.map(k => <option key={k} value={k}>{k.charAt(0).toUpperCase() + k.slice(1)}</option>)}
                  </select>
                </div>

                {/* Singkatan */}
                <div>
                  <label style={labelStyle}>Singkatan *</label>
                  <input name="singkatan" value={form.singkatan} onChange={handleChange} required
                    placeholder="Contoh: OSN" maxLength={20}
                    style={inputStyle}/>
                </div>

                {/* Penyelenggara */}
                <div>
                  <label style={labelStyle}>Penyelenggara</label>
                  <input name="penyelenggara" value={form.penyelenggara} onChange={handleChange}
                    placeholder="Contoh: Kemendikbud"
                    style={inputStyle}/>
                </div>

                {/* Target */}
                <div>
                  <label style={labelStyle}>Target Peserta</label>
                  <select name="target" value={form.target} onChange={handleChange} style={inputStyle}>
                    {targetOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Deadline */}
                <div>
                  <label style={labelStyle}>Deadline</label>
                  <input name="deadline" type="date" value={form.deadline} onChange={handleChange}
                    style={inputStyle}/>
                </div>

                {/* Link Daftar */}
                <div>
                  <label style={labelStyle}>Link Pendaftaran</label>
                  <input name="link_daftar" value={form.link_daftar} onChange={handleChange}
                    placeholder="https://..."
                    style={inputStyle}/>
                </div>

                {/* Gratis */}
                <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <label style={labelStyle}>Biaya Pendaftaran:</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[true, false].map(v => (
                      <button key={String(v)} type="button"
                        onClick={() => setForm(prev => ({ ...prev, gratis: v }))}
                        style={{
                          padding: '8px 20px', borderRadius: 50, fontWeight: 800, fontSize: 13,
                          border: '2px solid',
                          borderColor: form.gratis === v ? '#2D1B69' : '#E0DCF0',
                          backgroundColor: form.gratis === v ? '#2D1B69' : 'white',
                          color: form.gratis === v ? 'white' : '#555',
                          cursor: 'pointer', fontFamily: 'inherit',
                        }}>
                        {v ? 'Gratis' : 'Berbayar'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Warna */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Warna Kartu</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {warnaOptions.map(w => (
                      <button key={w.warna} type="button"
                        onClick={() => handleWarna(w.warna, w.teks)}
                        style={{
                          width: 40, height: 40, borderRadius: 10,
                          backgroundColor: w.warna,
                          border: form.warna === w.warna ? '3px solid #2D1B69' : '2px solid #E0DCF0',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 900, fontSize: 10, color: w.teks,
                        }}>
                        {form.warna === w.warna ? '✓' : ''}
                      </button>
                    ))}
                  </div>
                  {/* Preview */}
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 50, height: 50, backgroundColor: form.warna, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 10, color: form.teks_warna }}>
                      {form.singkatan || 'ABC'}
                    </div>
                    <span style={{ fontSize: 12, color: '#AAA', fontWeight: 600 }}>Preview kartu</span>
                  </div>
                </div>

              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: '14px', backgroundColor: '#F5A623', color: '#2D1B69', fontWeight: 900, fontSize: 15, border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit', opacity: saving ? 0.7 : 1 }}>
                  {saving ? 'Menyimpan...' : editId ? '💾 Update Lomba' : '➕ Tambah Lomba'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
                  style={{ padding: '14px 24px', backgroundColor: 'white', color: '#555', fontWeight: 800, fontSize: 15, border: '2px solid #E0DCF0', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* HEADER TABEL */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontWeight: 900, fontSize: 18, color: '#2D1B69' }}>
            📋 Daftar Lomba ({lombas.length})
          </h2>
          {!showForm && (
            <button onClick={handleTambah}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', backgroundColor: '#2D1B69', color: 'white', fontWeight: 800, fontSize: 14, border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Tambah Lomba
            </button>
          )}
        </div>

        {/* TABEL LOMBA */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#AAA', fontWeight: 700 }}>Memuat data... ⏳</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {lombas.map(lomba => (
              <div key={lomba.id} style={{ backgroundColor: 'white', borderRadius: 16, padding: 16, boxShadow: '0 2px 12px rgba(45,27,105,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>

                {/* Logo */}
                <div style={{ width: 56, height: 56, backgroundColor: lomba.warna, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 900, fontSize: 10, color: lomba.teks_warna }}>
                  {lomba.singkatan}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 style={{ fontWeight: 900, fontSize: 14, color: '#1A0F3C', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lomba.nama}</h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 50, fontWeight: 800, fontSize: 11, backgroundColor: '#EEF2FF', color: '#4A2F9E' }}>{lomba.kategori}</span>
                    <span style={{ padding: '2px 8px', borderRadius: 50, fontWeight: 800, fontSize: 11, backgroundColor: lomba.gratis ? '#FFF5E6' : '#F8F8F8', color: lomba.gratis ? '#E67E22' : '#888' }}>
                      {lomba.gratis ? 'Gratis' : 'Berbayar'}
                    </span>
                    {lomba.target && (
                      <span style={{ padding: '2px 8px', borderRadius: 50, fontWeight: 800, fontSize: 11, backgroundColor: '#E8F5E9', color: '#27AE60' }}>{lomba.target}</span>
                    )}
                    {lomba.deadline && (
                      <span style={{ padding: '2px 8px', borderRadius: 50, fontWeight: 800, fontSize: 11, backgroundColor: '#FFE8E8', color: '#C0392B' }}>
                        ⏰ {new Date(lomba.deadline).toLocaleDateString('id-ID')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button onClick={() => handleEdit(lomba)}
                    style={{ padding: '8px 14px', backgroundColor: '#EEF2FF', color: '#4A2F9E', fontWeight: 800, fontSize: 13, border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>
                    ✏️ Edit
                  </button>
                  <button onClick={() => setDeleteConfirm(lomba.id)}
                    style={{ padding: '8px 14px', backgroundColor: '#FFE8E8', color: '#C0392B', fontWeight: 800, fontSize: 13, border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {deleteConfirm && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ backgroundColor: 'white', borderRadius: 20, padding: 28, maxWidth: 360, width: '100%', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
              <h3 style={{ fontWeight: 900, fontSize: 18, color: '#1A0F3C', marginBottom: 8 }}>Hapus Lomba?</h3>
              <p style={{ fontWeight: 600, fontSize: 14, color: '#888', marginBottom: 24 }}>
                Data lomba ini akan dihapus permanen dan tidak bisa dikembalikan.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={() => setDeleteConfirm(null)}
                  style={{ flex: 1, padding: '12px', backgroundColor: 'white', color: '#555', fontWeight: 800, border: '2px solid #E0DCF0', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Batal
                </button>
                <button onClick={() => handleDelete(deleteConfirm)}
                  style={{ flex: 1, padding: '12px', backgroundColor: '#C0392B', color: 'white', fontWeight: 800, border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const labelStyle = {
  display: 'block', fontWeight: 800, fontSize: 13,
  color: '#2D1B69', marginBottom: 6,
};

const inputStyle = {
  width: '100%', padding: '10px 14px',
  border: '2px solid #E0DCF0', borderRadius: 10,
  fontWeight: 600, fontSize: 14, color: '#1A0F3C',
  outline: 'none', fontFamily: 'Nunito, sans-serif',
  backgroundColor: 'white', boxSizing: 'border-box',
};
