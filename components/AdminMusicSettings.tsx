"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Music2, Trash2, Upload, Volume2, Play, ListMusic } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type MusicTrack = { id: string; path: string; url: string; title: string };
type MusicSettings = {
  id: number;
  enabled: boolean;
  track_url: string;
  title: string;
  volume: number;
  tracks: MusicTrack[];
};

const BUCKET = "site-music";
const DEFAULTS: MusicSettings = {
  id: 1,
  enabled: false,
  track_url: "",
  title: "REDBOX Background Music",
  volume: 35,
  tracks: [],
};
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function AdminMusicSettings() {
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<MusicSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await supabase
        .from("site_music")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (!active) return;
      if (data) {
        setForm({
          ...DEFAULTS,
          ...data,
          tracks: Array.isArray(data.tracks) ? data.tracks : [],
        });
      }
      if (error) {
        setNotice(
          error.message.toLowerCase().includes("does not exist")
            ? "Fitur musik belum disiapkan di Supabase. Jalankan file supabase/migrations/20261121_site_music_playlist.sql terlebih dahulu."
            : error.message
        );
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [supabase]);

  async function persist(next: MusicSettings, successMessage: string) {
    setSaving(true);
    setNotice("");
    const { error } = await supabase.from("site_music").upsert(
      {
        id: 1,
        enabled: next.enabled,
        track_url: next.track_url,
        title: next.title,
        volume: Math.min(100, Math.max(0, Number(next.volume) || 0)),
        tracks: next.tracks,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    setSaving(false);
    if (error) {
      setNotice(error.message);
      return false;
    }
    setForm(next);
    setNotice(successMessage);
    return true;
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const url = form.track_url.trim();
    if (url && !isHttpUrl(url)) {
      setNotice("URL musik harus berupa alamat http:// atau https:// yang valid.");
      return;
    }
    await persist(
      { ...form, track_url: url, title: form.title.trim() || "REDBOX Background Music" },
      "Pengaturan musik berhasil disimpan untuk seluruh pengunjung."
    );
  }

  async function uploadTracks(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    for (const file of files) {
      if (!file.type.startsWith("audio/")) {
        setNotice(`File ${file.name} bukan file audio.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setNotice(`Ukuran ${file.name} melebihi batas 20 MB.`);
        return;
      }
    }

    setUploading(true);
    setNotice("");
    const uploaded: MusicTrack[] = [];
    for (const file of files) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${safeName}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
        cacheControl: "3600",
        contentType: file.type || "audio/mpeg",
        upsert: false,
      });
      if (error) {
        if (uploaded.length) {
          await supabase.storage.from(BUCKET).remove(uploaded.map((track) => track.path));
        }
        setUploading(false);
        setNotice(error.message);
        return;
      }
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      uploaded.push({
        id: path,
        path,
        url: data.publicUrl,
        title: file.name.replace(/\.[^.]+$/, ""),
      });
    }

    const tracks = [...form.tracks, ...uploaded];
    const firstTrack = form.track_url ? null : uploaded[0];
    const next = {
      ...form,
      tracks,
      track_url: firstTrack?.url || form.track_url,
      title: firstTrack?.title || form.title,
    };
    const ok = await persist(next, `${uploaded.length} lagu berhasil diunggah.`);
    if (!ok) {
      await supabase.storage.from(BUCKET).remove(uploaded.map((track) => track.path));
    }
    setUploading(false);
  }

  async function chooseTrack(track: MusicTrack) {
    await persist(
      { ...form, track_url: track.url, title: track.title },
      `Lagu aktif diubah menjadi “${track.title}”.`
    );
  }

  async function deleteTrack(track: MusicTrack) {
    const tracks = form.tracks.filter((item) => item.id !== track.id);
    const wasActive = form.track_url === track.url;
    const nextTrack = wasActive ? tracks[0] : null;
    const next = {
      ...form,
      tracks,
      track_url: nextTrack?.url || (wasActive ? "" : form.track_url),
      title: nextTrack?.title || (wasActive ? "REDBOX Background Music" : form.title),
      enabled: wasActive && !nextTrack ? false : form.enabled,
    };
    const ok = await persist(next, `Lagu “${track.title}” dihapus dari playlist.`);
    if (!ok) return;
    const { error } = await supabase.storage.from(BUCKET).remove([track.path]);
    if (error) setNotice(`Lagu dihapus dari playlist, tetapi file Storage belum terhapus: ${error.message}`);
  }

  return (
    <section className="panel admin-music-panel">
      <div className="admin-music-heading">
        <div className="admin-music-title">
          <span className="admin-music-title-icon"><Music2 size={20} /></span>
          <div>
            <p className="panel-kicker">Pengaturan Website</p>
            <h3>Background Music</h3>
            <p className="admin-music-subtitle">Atur musik yang diputar di seluruh halaman website REDBOX.</p>
          </div>
        </div>
        <span className={`admin-music-status ${form.enabled ? "is-on" : "is-off"}`}>
          <span /> {form.enabled ? "Musik aktif" : "Musik nonaktif"}
        </span>
      </div>

      {loading ? (
        <div className="admin-music-loading"><Loader2 className="spin-icon" size={18} /> Memuat pengaturan musik...</div>
      ) : (
        <form onSubmit={saveSettings} className="admin-music-form">
          <div className="admin-music-card music-enable-card">
            <div className="admin-music-card-copy">
              <span className="admin-music-card-icon"><Volume2 size={18} /></span>
              <div>
                <b>Aktifkan musik website</b>
                <small>Musik tersedia untuk semua pengunjung saat fitur ini aktif.</small>
              </div>
            </div>
            <label className="admin-music-switch" aria-label="Aktifkan musik website">
              <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
              <span />
            </label>
          </div>

          <div className="admin-music-card admin-music-volume">
            <div className="admin-music-section-head">
              <div>
                <b>Volume awal</b>
                <small>Atur tingkat suara saat musik mulai diputar.</small>
              </div>
              <strong>{form.volume}%</strong>
            </div>
            <input className="admin-music-range" type="range" min="0" max="100" value={form.volume} onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })} />
            <div className="admin-music-range-labels"><span>Hening</span><span>Maksimal</span></div>
          </div>

          <div className="admin-music-card admin-music-upload">
            <div className="admin-music-section-head">
              <div>
                <b>Tambah lagu ke playlist</b>
                <small>MP3, OGG, WAV, atau AAC · maksimal 20 MB per lagu.</small>
              </div>
              <span className="admin-music-upload-icon"><Upload size={18} /></span>
            </div>
            <label className="admin-music-dropzone">
              <input type="file" accept="audio/*" multiple onChange={uploadTracks} disabled={uploading || saving} />
              <span className="admin-music-upload-symbol"><Upload size={20} /></span>
              <b>{uploading ? "Sedang mengunggah lagu..." : "Pilih file audio"}</b>
              <small>{uploading ? "Mohon tunggu, jangan tutup halaman." : "Ketuk untuk memilih satu atau beberapa file."}</small>
            </label>
            {(uploading || saving) && (
              <p className="admin-music-progress"><Loader2 size={15} className="spin-icon" /> {uploading ? "Mengunggah lagu..." : "Menyimpan perubahan..."}</p>
            )}
          </div>

          <div className="admin-music-card admin-music-playlist">
            <div className="admin-music-section-head">
              <div>
                <b>Playlist musik</b>
                <small>{form.tracks.length} lagu tersimpan · pilih satu lagu untuk diputar.</small>
              </div>
              <span className="admin-music-count"><ListMusic size={15} /> {form.tracks.length}</span>
            </div>
            {form.tracks.length === 0 ? (
              <div className="admin-music-empty">
                <Music2 size={22} />
                <b>Playlist masih kosong</b>
                <span>Unggah file audio untuk mulai membuat playlist.</span>
              </div>
            ) : (
              <div className="admin-music-track-list">
                {form.tracks.map((track, index) => {
                  const active = form.track_url === track.url;
                  return (
                    <div key={track.id} className={`admin-music-track ${active ? "is-active" : ""}`}>
                      <span className="admin-music-track-number">{active ? <Volume2 size={16} /> : String(index + 1).padStart(2, "0")}</span>
                      <div className="admin-music-track-info">
                        <b title={track.title}>{track.title}</b>
                        <small>{active ? "Sedang dipilih sebagai lagu aktif" : "Tersimpan di playlist"}</small>
                      </div>
                      <div className="admin-music-track-actions">
                        {active ? (
                          <span className="admin-music-active-label"><Check size={14} /> Aktif</span>
                        ) : (
                          <button type="button" className="admin-music-select-btn" disabled={saving || uploading} onClick={() => chooseTrack(track)}><Play size={14} /> Pilih lagu</button>
                        )}
                        <button type="button" className="admin-music-delete-btn" disabled={saving || uploading} onClick={() => deleteTrack(track)} aria-label={`Hapus ${track.title}`} title="Hapus lagu"><Trash2 size={15} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <details className="admin-music-advanced">
            <summary>Pengaturan lanjutan · URL audio eksternal</summary>
            <div className="admin-music-advanced-fields">
              <label>URL file audio
                <input type="url" value={form.track_url} onChange={(e) => setForm({ ...form, track_url: e.target.value })} placeholder="https://domain.com/audio.mp3" />
              </label>
              <label>Judul lagu
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="REDBOX Store Music" maxLength={80} />
              </label>
            </div>
          </details>

          <div className="admin-music-footer">
            {notice && <p className="admin-music-notice" role="status">{notice}</p>}
            <button type="submit" className="primary-btn admin-music-save" disabled={saving || uploading}>
              {saving ? <Loader2 size={17} className="spin-icon" /> : <Check size={17} />}
              <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Musik"}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
