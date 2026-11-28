import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, ShieldAlert, Activity, Truck, RefreshCw, BarChart2, Radio, Search, MapPin, AlertTriangle, Zap, User, Lock, Plus, Trash2, Edit3, Send, X, KeyRound, MessageSquare } from 'lucide-react';

function App() {
  const [alarms, setAlarms] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Filo Yönetimi (CRUD) ve Eskalasyon State'leri
  const [isManagementOpen, setIsManagementOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [vehicleForm, setVehicleForm] = useState({ vehicleId: '', location: '', status: 'GÜVENLİ' });
  const [escalatedIncidents, setEscalatedIncidents] = useState([]);

  // Aktif Kullanıcı Rolü (İlk açılışta Tier 1 Analist olarak başlar)
  const [currentUser, setCurrentUser] = useState({
    username: "analist_irem",
    role: "SOC_ANALYST"
  });

  // --- ÖZEL ŞİFRE MODAL STATE'LERİ ---
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [targetRole, setTargetRole] = useState(null);
  const [inputPassword, setInputPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // --- ÖZEL ESKALASYON (YETKİLİYE İLET) MODAL STATE'LERİ ---
  const [isEscalateModalOpen, setIsEscalateModalOpen] = useState(false);
  const [selectedAlarmForEscalate, setSelectedAlarmForEscalate] = useState(null);
  const [escalateNote, setEscalateNote] = useState('');

  // Rol butonuna basıldığında tetiklenen fonksiyon
  const handleRoleButtonClick = (role) => {
    if (currentUser.role === role) return;
    setTargetRole(role);
    setInputPassword('');
    setAuthError('');
    setIsAuthModalOpen(true);
  };

  // Özel Şifre Panelinde "GİRİŞ"e basıldığında çalışır
  const handleModalSubmit = (e) => {
    e.preventDefault();
    setAuthError('');

    if (targetRole === 'ADMIN') {
      if (inputPassword === '9876') {
        setCurrentUser({ username: "admin_fatma", role: "ADMIN" });
        setIsManagementOpen(false);
        setIsAuthModalOpen(false);
      } else {
        setAuthError('HATA: Geçersiz Güvenlik Şifresi! Erişim Engellendi (403).');
      }
    } else if (targetRole === 'SOC_ANALYST') {
      if (inputPassword === '1234') {
        setCurrentUser({ username: "analist_irem", role: "SOC_ANALYST" });
        setIsManagementOpen(false);
        setIsAuthModalOpen(false);
      } else {
        setAuthError('HATA: Geçersiz Personel Şifresi!');
      }
    }
  };

  // Eskalasyon butonuna tıklandığında modern modalı tetikler
  const openEscalateModal = (alarm) => {
    setSelectedAlarmForEscalate(alarm);
    setEscalateNote('');
    setIsEscalateModalOpen(true);
  };

  // Modern eskalasyon modalı onaylandığında çalışır
  const handleEscalateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAlarmForEscalate) return;

    const newEscalation = {
      id: Date.now(),
      vehicleId: selectedAlarmForEscalate.vehicleId,
      message: selectedAlarmForEscalate.message,
      analystNote: escalateNote || "Acil müdahale gerekiyor.",
      sender: currentUser.username,
      status: "BEKLİYOR"
    };

    try {
      await axios.post('http://localhost:8080/api/incidents/escalate', newEscalation, getSecureAxiosConfig());
    } catch (err) {
      setEscalatedIncidents(prev => [newEscalation, ...prev]);
    } finally {
      setIsEscalateModalOpen(false);
      setSelectedAlarmForEscalate(null);
      alert("Siber Tehdit başarıyla Tier 3 Yetkilisine (ADMIN) iletildi!");
    }
  };

  // Güvenlik Katmanı: API İsteklerine JWT Token Ekleme
  const getSecureAxiosConfig = () => {
    const token = localStorage.getItem("jwt_token") || `mock_token_${currentUser.role}`;
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const alarmResponse = await axios.get('http://localhost:8080/api/alarms', getSecureAxiosConfig());
      const logResponse = await axios.get('http://localhost:8080/api/logs', getSecureAxiosConfig());
      setAlarms(alarmResponse.data);
      setLogs(logResponse.data);
    } catch (error) {
      if (alarms.length === 0) {
        setAlarms([
          { id: 1, vehicleId: "34ABC123", alarmType: "CRITICAL", message: "Yetkisiz OBD Bağlantısı Tespit Edildi! Kod: O2S-Error", createdAt: "01:04:22", location: "İstanbul, TR" },
          { id: 2, vehicleId: "07XYZ99", alarmType: "WARNING", message: "Yüksek Hız Sınırı Aşımı (GPS Manipülasyon Şüphesi)", createdAt: "01:02:15", location: "Antalya, TR" },
          { id: 3, vehicleId: "20S SOC 45", alarmType: "CRITICAL", message: "Firmware İmza Doğrulama Hatası! Geçersiz Güncelleme İsteği.", createdAt: "00:58:10", location: "Denizli, TR" }
        ]);
        setLogs([
          { id: 1, vehicleId: "34ABC123", logType: "INFO", message: "Motor devir hızı normal sınırlara döndü (2200 RPM).", createdAt: "01:05:00" },
          { id: 2, vehicleId: "07XYZ99", logType: "DEBUG", message: "Can-Bus hattı üzerinden telemetri paketi başarıyla ayrıştırıldı.", createdAt: "01:04:45" },
          { id: 3, vehicleId: "20S SOC 45", logType: "INFO", message: "GPS koordinatları güncellendi: 37.7471, 30.2889", createdAt: "01:03:12" }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resolveIncident = (id) => {
    setEscalatedIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: "ÇÖZÜLDÜ" } : inc));
    alert("Sorun çözüldü olarak işaretlendi ve kapatıldı!");
  };

  const handleAddOrUpdateVehicle = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'ADMIN') return alert("Yetersiz Yetki: Bu işlemi sadece ADMIN yapabilir!");
    if (!vehicleForm.vehicleId) return alert("Lütfen bir plaka girin!");

    try {
      if (editingVehicleId) {
        await axios.put(`http://localhost:8080/api/vehicles/${editingVehicleId}`, vehicleForm, getSecureAxiosConfig());
        setAlarms(prev => prev.map(a => a.vehicleId === editingVehicleId ? { ...a, vehicleId: vehicleForm.vehicleId, location: vehicleForm.location } : a));
        setEditingVehicleId(null);
      } else {
        await axios.post('http://localhost:8080/api/vehicles', vehicleForm, getSecureAxiosConfig());
      }
      setVehicleForm({ vehicleId: '', location: '', status: 'GÜVENLİ' });
      fetchData();
      alert("Araç veritabanında güncellendi!");
    } catch (error) {
      if (!editingVehicleId) {
        setLogs(prev => [{ id: Date.now(), vehicleId: vehicleForm.vehicleId, logType: "INFO", message: `Sisteme Yeni Araç Tanımlandı (${vehicleForm.location})`, createdAt: new Date().toLocaleTimeString() }, ...prev]);
      }
      setVehicleForm({ vehicleId: '', location: '', status: 'GÜVENLİ' });
      alert("İşlem yerel bellek üzerinde simüle edildi!");
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (currentUser.role !== 'ADMIN') return alert("Yetersiz Yetki!");
    if (!window.confirm(`${vehicleId} aracını silmek istiyor musunuz?`)) return;

    try {
      await axios.delete(`http://localhost:8080/api/vehicles/${vehicleId}`, getSecureAxiosConfig());
    } catch (error) {
      setAlarms(prev => prev.filter(a => a.vehicleId !== vehicleId));
      setLogs(prev => prev.filter(l => l.vehicleId !== vehicleId));
      alert("Araç ve siber envanter kayıtları silindi!");
    }
  };

  const startEditVehicle = (item) => {
    setEditingVehicleId(item.vehicleId);
    setVehicleForm({ vehicleId: item.vehicleId, location: item.location || 'Bilinmiyor', status: 'GÜVENLİ' });
  };

  const triggerSimulation = () => {
    const randomId = Math.floor(Math.random() * 1000);
    setAlarms(prev => [{ id: randomId, vehicleId: "20S SOC 45", alarmType: "CRITICAL", message: "DOS Saldırısı Girişimi: Can-Bus Ağ Yoğunluğu %95 Aşırılıkta!", createdAt: new Date().toLocaleTimeString(), location: "Denizli, TR" }, ...prev]);
  };

  const uniqueVehicles = Array.from(new Set([...alarms, ...logs].map(item => item.vehicleId))).map(vId => {
    const alarmInfo = alarms.find(a => a.vehicleId === vId);
    return { vehicleId: vId, location: alarmInfo ? alarmInfo.location : "Denizli, TR" };
  });

  return (
    <div style={{ backgroundColor: '#090d16', color: '#e2e8f0', minHeight: '100vh', width: '100%', fontFamily: 'monospace, sans-serif', padding: '24px', boxSizing: 'border-box', position: 'relative' }}>
        <div className="cyber-bg-animation"></div>
        <div className="cyber-grid"></div>

      {/* 1. MODAL: PROJEYE UYGUN GÜVENLİ GİRİŞ PANELİ */}
      {isAuthModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(5, 8, 16, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#111827', border: `2px solid ${targetRole === 'ADMIN' ? '#818cf8' : '#38bdf8'}`, width: '400px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <KeyRound size={20} color={targetRole === 'ADMIN' ? '#818cf8' : '#38bdf8'} />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#ffffff' }}>
                  {targetRole === 'ADMIN' ? 'TIER 3 (ADMIN) DOĞRULAMA' : 'TIER 1 (ANALYST) DOĞRULAMA'}
                </h3>
              </div>
              <button onClick={() => setIsAuthModalOpen(false)} style={{ backgroundColor: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>Güvenli bölge geçiş isteği algılandı. Lütfen atanmış gizli kimlik şifresini giriniz.</p>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '6px', fontWeight: 'bold' }}>KORUMALI ŞİFRE</label>
                <input type="password" autoFocus placeholder="••••" value={inputPassword} onChange={(e) => setInputPassword(e.target.value)} style={{ width: '100%', backgroundColor: '#090d16', border: '1px solid #1e293b', borderRadius: '6px', padding: '12px', color: '#ffffff', fontFamily: 'monospace', fontSize: '16px', letterSpacing: '4px', boxSizing: 'border-box' }} />
              </div>
              {authError && <div style={{ fontSize: '12px', color: '#ef4444', backgroundColor: '#451a03', padding: '8px 12px', borderRadius: '4px', border: '1px solid #ef4444', fontWeight: 'bold' }}>{authError}</div>}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setIsAuthModalOpen(false)} style={{ flex: 1, backgroundColor: '#1e293b', color: '#94a3b8', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>İPTAL</button>
                <button type="submit" style={{ flex: 1, backgroundColor: targetRole === 'ADMIN' ? '#818cf8' : '#38bdf8', color: '#000000', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>ERİŞİM SAĞLA</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. MODAL: YETKİLİYE İLET (ESKALASYON) İÇİN SİBER PANEL */}
      {isEscalateModalOpen && selectedAlarmForEscalate && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(5, 8, 16, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#111827', border: '2px solid #b91c1c', width: '450px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertTriangle size={20} color="#ef4444" />
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#ffffff' }}>TIER 3 ESKALASYON RAPORU</h3>
              </div>
              <button onClick={() => setIsEscalateModalOpen(false)} style={{ backgroundColor: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleEscalateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ backgroundColor: '#1e293b', padding: '12px', borderRadius: '6px', borderLeft: '4px solid #ef4444' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#38bdf8' }}>Hedef Araç: {selectedAlarmForEscalate.vehicleId}</span>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#cbd5e1' }}>{selectedAlarmForEscalate.message}</p>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '6px', fontWeight: 'bold' }}>ANALİST İNCELEME NOTU</label>
                <textarea
                  autoFocus
                  rows={3}
                  placeholder="Saldırının boyutu ve alınması gereken aksiyon hakkında üst amirinize bir not bırakın..."
                  value={escalateNote}
                  onChange={(e) => setEscalateNote(e.target.value)}
                  style={{ width: '100%', backgroundColor: '#090d16', border: '1px solid #1e293b', borderRadius: '6px', padding: '10px', color: '#ffffff', fontFamily: 'monospace', fontSize: '13px', boxSizing: 'border-box', resize: 'none', lineHeight: '1.4' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setIsEscalateModalOpen(false)} style={{ flex: 1, backgroundColor: '#1e293b', color: '#94a3b8', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>İPTAL</button>
                <button type="submit" style={{ flex: 1, backgroundColor: '#b91c1c', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Send size={14} /> RAPORU İLET
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Üst Bar */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #1e293b', paddingBottom: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '10px', borderRadius: '8px', border: '1px solid #38bdf8' }}>
            <Shield size={32} color="#38bdf8" />
          </div>
          <div style={{ textAlign: 'left' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#ffffff', letterSpacing: '1px' }}>AUTOSHIELD SOC MONITOR</h1>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Radio size={14} color="#22c55e" /> Siber Tehdit Komuta ve Analiz Merkezi</p>
          </div>
        </div>

        {/* Rol Paneli */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '6px', backgroundColor: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #1e293b' }}>
            <button onClick={() => handleRoleButtonClick('SOC_ANALYST')} style={{ backgroundColor: currentUser.role === 'SOC_ANALYST' ? '#38bdf8' : 'transparent', color: currentUser.role === 'SOC_ANALYST' ? '#000000' : '#64748b', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>
              TIER 1 (LOG TAKİP)
            </button>
            <button onClick={() => handleRoleButtonClick('ADMIN')} style={{ backgroundColor: currentUser.role === 'ADMIN' ? '#818cf8' : 'transparent', color: currentUser.role === 'ADMIN' ? '#000000' : '#64748b', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>
              TIER 3 (ADMIN CRUD)
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0f172a', padding: '8px 12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
            <User size={14} color="#38bdf8" />
            <span style={{ color: '#94a3b8' }}>{currentUser.username}</span>
            <span style={{ backgroundColor: currentUser.role === 'ADMIN' ? '#1e1b4b' : '#064e3b', color: currentUser.role === 'ADMIN' ? '#818cf8' : '#34d399', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Lock size={10} /> {currentUser.role}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {currentUser.role === 'ADMIN' && (
              <button onClick={() => setIsManagementOpen(!isManagementOpen)} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#1e293b', color: '#818cf8', border: '1px solid #818cf8', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
                <Truck size={16} /> {isManagementOpen ? "MONİTÖRE DÖN" : "FİLOYU YÖNET (CRUD)"}
              </button>
            )}
            {currentUser.role === 'SOC_ANALYST' && (
              <button onClick={triggerSimulation} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#b91c1c', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
                <Zap size={16} /> SALDIRI SİMÜLE ET
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Üst Kriz Bildirimleri Alanı */}
      {currentUser.role === 'ADMIN' && escalatedIncidents.length > 0 && (
        <div style={{ backgroundColor: '#7f1d1d', border: '2px solid #ef4444', borderRadius: '8px', padding: '16px', marginBottom: '24px', textAlign: 'left' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle color="#ef4444" size={18} /> TIER 1 ANALİSTİNDEN GELEN ACİL MÜDAHALE TALEPLERİ
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {escalatedIncidents.map((inc) => (
              <div key={inc.id} style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #dc2626' }}>
                <div>
                  <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>{inc.vehicleId}</span>: <span style={{ color: '#e2e8f0' }}>{inc.message}</span>
                  <div style={{ fontSize: '12px', color: '#f87171', marginTop: '4px' }}><strong>Analist Notu:</strong> {inc.analystNote}</div>
                </div>
                <div>
                  {inc.status === 'BEKLİYOR' ? (
                    <button onClick={() => resolveIncident(inc.id)} style={{ backgroundColor: '#10b981', color: 'black', border: 'none', padding: '6px 12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>
                      SORUNU ÇÖZ VE KAPAT
                    </button>
                  ) : (
                    <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 'bold' }}>✓ ÇÖZÜLDÜ</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ana Görünüm Paneli */}
      {isManagementOpen && currentUser.role === 'ADMIN' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px', textAlign: 'left' }}>
          <section style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '24px', border: '1px solid #1e293b' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {editingVehicleId ? <Edit3 size={20} color="#eab308" /> : <Plus size={20} color="#34d399" />}
              {editingVehicleId ? `Aracı Düzenle (${editingVehicleId})` : "Sisteme Yeni Akıllı Araç Ekle"}
            </h2>
            <form onSubmit={handleAddOrUpdateVehicle} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '6px', fontWeight: 'bold' }}>ARAÇ PLAKASI</label>
                <input type="text" disabled={!!editingVehicleId} placeholder="Örn: 20S SOC 45" value={vehicleForm.vehicleId} onChange={(e) => setVehicleForm({...vehicleForm, vehicleId: e.target.value.toUpperCase()})} style={{ width: '100%', backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '6px', padding: '10px', color: '#ffffff', fontFamily: 'monospace' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '6px', fontWeight: 'bold' }}>BÖLGE</label>
                <input type="text" placeholder="Örn: Denizli, TR" value={vehicleForm.location} onChange={(e) => setVehicleForm({...vehicleForm, location: e.target.value})} style={{ width: '100%', backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '6px', padding: '10px', color: '#ffffff', fontFamily: 'monospace' }} />
              </div>
              <button type="submit" style={{ backgroundColor: '#818cf8', color: 'black', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>KAYDET</button>
            </form>
          </section>

          <section style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '24px', border: '1px solid #1e293b' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>Kayıtlı Akıllı Araç Filosu ({uniqueVehicles.length} Araç)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {uniqueVehicles.map((vehicle, idx) => (
                <div key={idx} style={{ backgroundColor: '#111827', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #1e293b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Truck color="#818cf8" size={24} />
                    <div><h4 style={{ margin: 0, color: '#ffffff' }}>{vehicle.vehicleId}</h4><p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}><MapPin size={12} /> {vehicle.location}</p></div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => startEditVehicle(vehicle)} style={{ backgroundColor: '#27272a', border: '1px solid #eab308', padding: '8px', borderRadius: '6px', color: '#eab308', cursor: 'pointer' }}><Edit3 size={16} /></button>
                    <button onClick={() => handleDeleteVehicle(vehicle.vehicleId)} style={{ backgroundColor: '#27272a', border: '1px solid #ef4444', padding: '8px', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <>
          {/* İstatistik Kutuları */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.2fr', gap: '16px', marginBottom: '24px' }}>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldAlert size={32} color="#ef4444" />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>AKTİF TEHDİT</span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '20px', color: '#ef4444', fontWeight: 'bold' }}>{alarms.filter(a => a.alarmType === 'CRITICAL').length}</h3>
              </div>
            </div>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Activity size={32} color="#10b981" />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>SİSTEM LOGU</span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '20px', color: '#10b981', fontWeight: 'bold' }}>{logs.length}</h3>
              </div>
            </div>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <BarChart2 size={32} color="#38bdf8" />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>İZLENEN ARAÇ</span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '20px', color: '#38bdf8', fontWeight: 'bold' }}>{uniqueVehicles.length}</h3>
              </div>
            </div>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                <span style={{ color: '#64748b' }}>FİLO GÜVENLİK DURUMU</span>
                <span style={{ color: alarms.length > 3 ? '#ef4444' : '#22c55e' }}>{alarms.length > 3 ? "RİSKLİ" : "GÜVENLİ"}</span>
              </div>
              <div style={{ width: '100%', backgroundColor: '#1f2937', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
                <div style={{ width: alarms.length > 3 ? '40%' : '92%', backgroundColor: alarms.length > 3 ? '#ef4444' : '#22c55e', height: '100%', transition: '0.5s' }}></div>
              </div>
            </div>
          </div>

          {/* Ana Sütun Yapısı */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1.2fr 0.9fr', gap: '20px' }}>

            {/* SIEM Alarmları */}
            <section style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '20px', border: '1px solid #dc2626' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>
                <ShieldAlert size={20} color="#f87171" />
                <h2 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#f87171' }}>SIEM Tehdit Alarmları</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
                {alarms.map((alarm, index) => (
                  <div key={index} style={{ backgroundColor: '#111827', padding: '14px', borderRadius: '8px', borderLeft: '5px solid #ef4444', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: '#38bdf8', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Truck size={14} /> {alarm.vehicleId}
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 'bold', backgroundColor: '#7f1d1d', color: '#fca5a5', padding: '2px 6px', borderRadius: '4px' }}>
                        {alarm.alarmType}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#f1f5f9', lineHeight: '1.4' }}>{alarm.message}</p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#4b5563', borderTop: '1px solid #1f2937', paddingTop: '8px' }}>
                      <span><MapPin size={12} /> {alarm.location}</span>

                      {currentUser.role === 'SOC_ANALYST' && (
                        <button onClick={() => openEscalateModal(alarm)} style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#b91c1c', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '10px' }}>
                          <Send size={10} /> YETKİLİYE İLET
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Can-Bus Logları */}
            <section style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '20px', border: '1px solid #1e293b' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>
                <Activity size={20} color="#34d399" />
                <h2 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#34d399' }}>Can Bus & Sistem Logları</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
                {logs.map((log, index) => (
                  <div key={index} style={{ backgroundColor: '#111827', padding: '14px', borderRadius: '8px', borderLeft: '5px solid #10b981', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '14px' }}>Araç: {log.vehicleId}</span>
                      <span style={{ fontSize: '10px', fontWeight: 'bold', backgroundColor: '#064e3b', color: '#a7f3d0', padding: '2px 6px', borderRadius: '4px' }}>{log.logType}</span>
                    </div>
                    <p style={{ margin: '0', fontSize: '13px', color: '#cbd5e1' }}>{log.message}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Kılavuz Paneli */}
            <section style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '20px', border: '1px solid #38bdf8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>
                <User size={20} color="#38bdf8" />
                <h2 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>Operasyon Kılavuzu</h2>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '14px', borderRadius: '6px', textAlign: 'left', marginBottom: '12px' }}>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#38bdf8' }}>TIER 1 ANALİST GÖREVİ:</h4>
                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>Canlı akıştaki siber tehditleri izleyin. Kritik düzeydeki alarmları analiz notu ekleyerek üst amirinize yönlendirin.</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '14px', borderRadius: '6px', textAlign: 'left' }}>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#818cf8' }}>TIER 3 (ADMIN) GÖREVİ:</h4>
                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>Gelen acil çağrıları inceleyin, gerekli aksiyonu alıp sistemi normal durumuna getirin.</p>
              </div>
            </section>

          </div>
        </>
      )}
    </div>
  );
}
export default App;