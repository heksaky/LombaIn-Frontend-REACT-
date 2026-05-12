import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const jenjangList = [
  { value: '', label: 'Pilih Jenjang' },
  { value: 'SMA Kelas 10', label: 'SMA Kelas 10' },
  { value: 'SMA Kelas 11', label: 'SMA Kelas 11' },
  { value: 'SMA Kelas 12', label: 'SMA Kelas 12' },
  { value: 'Mahasiswa', label: 'Mahasiswa' },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    jenjang: user?.jenjang || '',
  });

  const [passForm, setPassForm] = useState({
    password_lama: '',
    password: '',
    password_confirmation: '',
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successPass, setSuccessPass] = useState('');
  const [errorPass, setErrorPass] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [activeTab, setActiveTab] = useState('profil');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.put('/profile', form);
      // Update local storage
      const updatedUser = { ...user, ...res.data.user };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setSuccessMsg('Profil berhasil diupdate! ✅');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal update profil');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    if (passForm.password !== passForm.password_confirmation) {
      setErrorPass('Password baru dan konfirmasi tidak sama!');
      return;
    }
    setLoadingPass(true);
    setSuccessPass('');
    setErrorPass('');
    try {
      await api.put('/profile/password', passForm);
      setSuccessPass('Password berhasil diubah! ✅');
      setPassForm({ password_lama: '', password: '', password_confirmation: '' });
    } catch (err) {
      setErrorPass(err.response?.data?.message || 'Gagal ganti password');
    } finally {
      setLoadingPass(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F2F0FA', fontFamily: 'Nunito, sans-serif' }}>

      {/* HEADER */}
      <header style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'white', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 2px 12px rgba(45,27,105,0.08)' }}>
        <button onClick={() => navigate('/dashboard')}
          style={{ display: 'flex', alignItems: 'center', gap: 8, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D1B69" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <h1 style={{ fontWeight: 900, fontSize: 18, color: '#2D1B69', flex: 1, textAlign: 'center' }}>Profil Saya</h1>
        <div style={{ width: 24 }}/>
      </header>

      {/* MAIN */}
      <main style={{ flex: 1, padding: '20px 16px 80px', maxWidth: 480, margin: '0 auto', width: '100%' }}>

        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ width: 90, height: 90, backgroundColor: '#2D1B69', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, boxShadow: '0 8px 24px rgba(45,27,105,0.2)' }}>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
          </div>
          <h2 style={{ fontWeight: 900, fontSize: 20, color: '#1A0F3C', marginBottom: 4 }}>{user?.name}</h2>
          <p style={{ fontWeight: 600, fontSize: 13, color: '#888' }}>{user?.email}</p>
          {user?.jenjang && (
            <span style={{ marginTop: 8, padding: '4px 14px', backgroundColor: '#F5A623', color: '#2D1B69', borderRadius: 50, fontWeight: 900, fontSize: 12 }}>
              {user.jenjang}
            </span>
          )}
        </div>

        {/* TABS */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, backgroundColor: 'white', borderRadius: 16, padding: 6, boxShadow: '0 2px 12px rgba(45,27,105,0.07)' }}>
          {['profil', 'password'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '10px', borderRadius: 12, fontWeight: 800, fontSize: 13,
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                backgroundColor: activeTab === tab ? '#2D1B69' : 'transparent',
                color: activeTab === tab ? 'white' : '#888',
                transition: 'all 0.2s',
              }}>
              {tab === 'profil' ? '👤 Edit Profil' : '🔒 Ganti Password'}
            </button>
          ))}
        </div>

        {/* TAB PROFIL */}
        {activeTab === 'profil' && (
          <div style={{ backgroundColor: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 12px rgba(45,27,105,0.07)' }}>

            {successMsg && (
              <div style={{ backgroundColor: '#e0ffe0', color: '#27ae60', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontWeight: 700, fontSize: 13, textAlign: 'center' }}>
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div style={{ backgroundColor: '#ffe0e0', color: '#c0392b', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontWeight: 700, fontSize: 13, textAlign: 'center' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              {/* Nama */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontWeight: 800, fontSize: 13, color: '#2D1B69', marginBottom: 8 }}>
                  Nama Lengkap
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#AAA' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="8" r="4"/>
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                    style={{ width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #E0DCF0', borderRadius: 12, fontWeight: 600, fontSize: 14, color: '#1A0F3C', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Email (readonly) */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontWeight: 800, fontSize: 13, color: '#2D1B69', marginBottom: 8 }}>
                  Email
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#AAA' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                  </span>
                  <input
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    style={{ width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #E0DCF0', borderRadius: 12, fontWeight: 600, fontSize: 14, color: '#AAA', outline: 'none', fontFamily: 'inherit', backgroundColor: '#F8F8F8', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Jenjang */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontWeight: 800, fontSize: 13, color: '#2D1B69', marginBottom: 8 }}>
                  Jenjang
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#AAA' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                    </svg>
                  </span>
                  <select
                    value={form.jenjang}
                    onChange={e => setForm({ ...form, jenjang: e.target.value })}
                    style={{ width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #E0DCF0', borderRadius: 12, fontWeight: 600, fontSize: 14, color: form.jenjang ? '#1A0F3C' : '#AAA', outline: 'none', fontFamily: 'inherit', backgroundColor: 'white', appearance: 'none', boxSizing: 'border-box', cursor: 'pointer' }}
                  >
                    {jenjangList.map(j => (
                      <option key={j.value} value={j.value}>{j.label}</option>
                    ))}
                  </select>
                  <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#AAA', pointerEvents: 'none' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </span>
                </div>

                {/* Jenjang Options Visual */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                  {jenjangList.slice(1).map(j => (
                    <button
                      key={j.value}
                      type="button"
                      onClick={() => setForm({ ...form, jenjang: j.value })}
                      style={{
                        padding: '6px 14px', borderRadius: 50, fontWeight: 800, fontSize: 12,
                        border: '2px solid',
                        borderColor: form.jenjang === j.value ? '#2D1B69' : '#E0DCF0',
                        backgroundColor: form.jenjang === j.value ? '#2D1B69' : 'white',
                        color: form.jenjang === j.value ? 'white' : '#888',
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                      }}
                    >
                      {j.label}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={loadingProfile}
                style={{ width: '100%', padding: '14px', backgroundColor: '#F5A623', color: '#2D1B69', fontWeight: 900, fontSize: 16, border: 'none', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit', opacity: loadingProfile ? 0.7 : 1 }}>
                {loadingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </form>
          </div>
        )}

        {/* TAB PASSWORD */}
        {activeTab === 'password' && (
          <div style={{ backgroundColor: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 12px rgba(45,27,105,0.07)' }}>

            {successPass && (
              <div style={{ backgroundColor: '#e0ffe0', color: '#27ae60', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontWeight: 700, fontSize: 13, textAlign: 'center' }}>
                {successPass}
              </div>
            )}
            {errorPass && (
              <div style={{ backgroundColor: '#ffe0e0', color: '#c0392b', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontWeight: 700, fontSize: 13, textAlign: 'center' }}>
                {errorPass}
              </div>
            )}

            <form onSubmit={handlePassSubmit}>
              {[
                { key: 'password_lama', label: 'Password Lama', placeholder: 'Masukan password lama' },
                { key: 'password', label: 'Password Baru', placeholder: 'Masukan password baru' },
                { key: 'password_confirmation', label: 'Konfirmasi Password Baru', placeholder: 'Ulangi password baru' },
              ].map(field => (
                <div key={field.key} style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontWeight: 800, fontSize: 13, color: '#2D1B69', marginBottom: 8 }}>
                    {field.label}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#AAA' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      type="password"
                      placeholder={field.placeholder}
                      value={passForm[field.key]}
                      onChange={e => setPassForm({ ...passForm, [field.key]: e.target.value })}
                      required
                      style={{ width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #E0DCF0', borderRadius: 12, fontWeight: 600, fontSize: 14, color: '#1A0F3C', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              ))}

              <button type="submit" disabled={loadingPass}
                style={{ width: '100%', padding: '14px', backgroundColor: '#2D1B69', color: 'white', fontWeight: 900, fontSize: 16, border: 'none', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit', marginTop: 8, opacity: loadingPass ? 0.7 : 1 }}>
                {loadingPass ? 'Menyimpan...' : 'Ganti Password'}
              </button>
            </form>
          </div>
        )}

        {/* Logout Button */}
        <button onClick={handleLogout}
          style={{ width: '100%', padding: '14px', backgroundColor: 'white', color: '#E74C3C', fontWeight: 900, fontSize: 15, border: '2px solid #E74C3C', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit', marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Keluar dari Akun
        </button>

      </main>

      {/* BOTTOM NAV */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', padding: '10px 0 14px', backgroundColor: 'white', boxShadow: '0 -2px 12px rgba(45,27,105,0.08)', zIndex: 10 }}>
        {[
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>, label: 'Beranda', active: false, onClick: () => navigate('/dashboard') },
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>, label: 'Cari', active: false, onClick: null },
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>, label: 'Simpan', active: false, onClick: null },
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>, label: 'Profil', active: true, onClick: null },
        ].map((item, i) => (
          <button key={i} onClick={item.onClick}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontWeight: 800, fontSize: 11, color: item.active ? '#2D1B69' : '#BBB', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
