"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown, Music2, Pause, Play, SkipBack, SkipForward, Volume2, Waves,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type MusicTrack = { id: string; path?: string; url: string; title: string };
type MusicSettings = {
  id: number;
  enabled: boolean;
  track_url: string;
  title: string;
  volume: number;
  tracks?: MusicTrack[];
};

const DEFAULTS: MusicSettings = {
  id: 1, enabled: false, track_url: "", title: "REDBOX Background Music",
  volume: 35, tracks: [],
};

export default function MusicPlayer() {
  const supabase = useMemo(() => createClient(), []);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [settings, setSettings] = useState<MusicSettings>(DEFAULTS);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(DEFAULTS.volume);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const tracks = useMemo<MusicTrack[]>(() => {
    const uploaded = settings.tracks || [];
    if (settings.track_url && !uploaded.some((track) => track.url === settings.track_url)) {
      return [{ id: "external-track", url: settings.track_url, title: settings.title || "REDBOX Music" }, ...uploaded];
    }
    return uploaded;
  }, [settings.tracks, settings.track_url, settings.title]);

  const currentTrack = settings.track_url ? tracks[trackIndex] || null : null;

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      const { data } = await supabase.from("site_music").select("*").eq("id", 1).maybeSingle();
      if (active && data) {
        const next = { ...DEFAULTS, ...data, tracks: Array.isArray(data.tracks) ? data.tracks : [] };
        setSettings(next);
        setVolume(next.volume);
        const selected = (next.tracks as MusicTrack[]).findIndex((track) => track.url === next.track_url);
        setTrackIndex(selected >= 0 ? selected : 0);
      }
    }
    loadSettings();
    const channel = supabase.channel("redbox-site-music")
      .on("postgres_changes", { event: "*", schema: "public", table: "site_music" }, loadSettings)
      .subscribe();
    return () => { active = false; supabase.removeChannel(channel); };
  }, [supabase]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = Math.min(1, Math.max(0, volume / 100));
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !settings.enabled || !currentTrack?.url) {
      audio?.pause();
      setPlaying(false);
      return;
    }
    setAudioError(false);
    if (audio.getAttribute("src") !== currentTrack.url) {
      audio.src = currentTrack.url;
      audio.load();
    }
    audio.play().then(() => {
      setPlaying(true);
      setBlocked(false);
    }).catch(() => {
      setPlaying(false);
      setBlocked(true);
    });
  }, [settings.enabled, currentTrack?.url]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.url) return;
    if (audio.paused) {
      try {
        await audio.play();
        setPlaying(true);
        setBlocked(false);
        setAudioError(false);
      } catch {
        setBlocked(true);
      }
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  function changeTrack(direction: -1 | 1) {
    if (tracks.length > 1) setTrackIndex((current) => (current + direction + tracks.length) % tracks.length);
  }

  function handleEnded() {
    if (tracks.length > 1) changeTrack(1);
    else setPlaying(false);
  }

  if (!settings.enabled || !currentTrack?.url) return null;

  return (
    <>
      <audio ref={audioRef} loop={tracks.length === 1} preload="none" onEnded={handleEnded}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setAudioError(true); }} />

      {!expanded ? (
        <div className="music-mini-group" aria-label="Kontrol musik">
          <button className="music-mini" type="button" onClick={togglePlayback}
            aria-label={playing ? "Jeda musik" : "Putar musik"} title={playing ? "Jeda musik" : "Putar musik"}>
            <span className={`music-wave ${playing ? "is-playing" : ""}`} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((bar) => <i key={bar} />)}
            </span>
            <span className="music-mini-label">{playing ? "PAUSE" : "PLAY"}</span>
            {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
          </button>
          {tracks.length > 1 && (
            <>
              <button className="music-mini-next" type="button" onClick={() => changeTrack(-1)}
                aria-label="Putar lagu sebelumnya" title="Lagu sebelumnya">
                <SkipBack size={16} />
              </button>
              <button className="music-mini-next" type="button" onClick={() => changeTrack(1)}
                aria-label="Putar lagu selanjutnya" title="Lagu selanjutnya">
                <SkipForward size={16} />
              </button>
            </>
          )}
          <button className="music-mini-expand" type="button" onClick={() => setExpanded(true)}
            aria-label="Buka kontrol musik lengkap" title="Kontrol musik lengkap">
            <ChevronDown size={15} />
          </button>
        </div>
      ) : (
        <section className="music-widget" aria-label="Pemutar musik REDBOX">
          <div className="music-widget-top">
            <span className={`music-wave ${playing ? "is-playing" : ""}`} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((bar) => <i key={bar} />)}
            </span>
            <div className="music-track-copy">
              <strong>REDBOX MUSIC</strong>
              <span title={currentTrack.title}>{currentTrack.title}</span>
            </div>
            <button className="music-icon-btn music-hide" type="button" onClick={() => setExpanded(false)}
              aria-label="Sembunyikan pemutar musik" title="Sembunyikan"><ChevronDown size={18} /></button>
          </div>

          <div className="music-widget-controls">
            {tracks.length > 1 && <button className="music-icon-btn" type="button" onClick={() => changeTrack(-1)} aria-label="Lagu sebelumnya"><SkipBack size={17} /></button>}
            <button className="music-play-btn" type="button" onClick={togglePlayback}
              aria-label={playing ? "Jeda musik" : "Putar musik"}><>{playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}</></button>
            {tracks.length > 1 && <button className="music-icon-btn" type="button" onClick={() => changeTrack(1)} aria-label="Lagu berikutnya"><SkipForward size={17} /></button>}
            <label className="music-volume" title={`Volume ${volume}%`}>
              <Volume2 size={16} />
              <input aria-label="Volume musik" type="range" min="0" max="100" value={volume}
                onChange={(event) => setVolume(Number(event.target.value))} />
            </label>
          </div>
          <p className="music-status">{audioError ? "File musik tidak dapat diputar" : blocked ? "Tekan Play untuk mulai mendengarkan" : playing ? "Sedang diputar" : "Musik dijeda"}</p>
        </section>
      )}

      <style jsx>{`
        .music-mini,.music-mini-next,.music-mini-expand,.music-widget{color:#fff;border:1px solid rgba(255,255,255,.16);background:linear-gradient(145deg,rgba(38,42,52,.96),rgba(17,19,25,.94));box-shadow:0 8px 24px rgba(18,20,28,.2),inset 0 1px 0 rgba(255,255,255,.13);backdrop-filter:blur(22px) saturate(1.45);-webkit-backdrop-filter:blur(22px) saturate(1.45)}
        .music-mini-group{position:relative;z-index:20;display:flex;align-items:center;gap:5px}
        .music-mini{position:relative;display:flex;align-items:center;justify-content:center;gap:7px;height:42px;min-width:44px;padding:0 11px;border-radius:14px;cursor:pointer;overflow:hidden;transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease}
        .music-mini-next,.music-mini-expand{display:grid;place-items:center;width:38px;height:42px;border-radius:13px;cursor:pointer;transition:transform .2s ease,border-color .2s ease,background .2s ease}
        .music-mini-next:hover,.music-mini-expand:hover{transform:translateY(-2px);border-color:rgba(255,111,130,.55);background:rgba(255,255,255,.12)}
        .music-mini:focus-visible,.music-mini-next:focus-visible,.music-mini-expand:focus-visible{outline:2px solid #FF9AA4;outline-offset:3px}
        .music-mini::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 25% 0%,rgba(255,91,112,.28),transparent 68%);pointer-events:none}
        .music-mini:hover{transform:translateY(-2px);border-color:rgba(255,111,130,.55);box-shadow:0 10px 26px rgba(198,40,54,.2),inset 0 1px 0 rgba(255,255,255,.18)}
        .music-mini-label{display:inline;font-size:9px;font-weight:850;letter-spacing:.12em;color:rgba(255,255,255,.86)}
        .music-widget{position:absolute;top:calc(100% + 12px);right:0;width:min(310px,calc(100vw - 28px));padding:15px;border-radius:20px;z-index:1300;background:linear-gradient(145deg,rgba(35,39,49,.97),rgba(15,17,23,.97));border-color:rgba(255,255,255,.17);box-shadow:0 22px 60px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.16);animation:music-pop .2s cubic-bezier(.2,.8,.2,1)}
        .music-widget-top{display:flex;align-items:center;gap:11px;min-width:0}
        .music-track-copy{display:flex;flex:1;min-width:0;flex-direction:column;gap:4px}
        .music-track-copy strong{font-size:9px;letter-spacing:.16em;color:#ff7182}
        .music-track-copy span{font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff}
        .music-wave{height:28px;display:flex;align-items:center;justify-content:center;gap:3px;flex:none;width:30px;border-radius:10px;background:rgba(222,53,75,.12)}
        .music-wave i{display:block;width:3px;height:7px;border-radius:5px;background:linear-gradient(#ff8794,#d92d45);transform-origin:center}
        .music-wave.is-playing i{animation:music-wave .72s ease-in-out infinite alternate}
        .music-wave.is-playing i:nth-child(2){animation-delay:-.48s}.music-wave.is-playing i:nth-child(3){animation-delay:-.2s}.music-wave.is-playing i:nth-child(4){animation-delay:-.58s}.music-wave.is-playing i:nth-child(5){animation-delay:-.34s}
        .music-icon-btn,.music-play-btn{border:1px solid rgba(255,255,255,.13);display:grid;place-items:center;flex:none;cursor:pointer;transition:background .18s ease,border-color .18s ease,transform .18s ease}
        .music-icon-btn{width:36px;height:36px;border-radius:12px;background:rgba(255,255,255,.075);color:#F4F6F8}
        .music-icon-btn:hover{background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.25);transform:translateY(-1px)}
        .music-hide{width:32px;height:32px;border-radius:10px}
        .music-play-btn{width:46px;height:46px;border-radius:16px;background:linear-gradient(135deg,#f05265,#a91f34);border:1px solid rgba(255,153,165,.6);color:#fff;box-shadow:0 7px 20px rgba(198,40,54,.32),inset 0 1px 0 rgba(255,255,255,.3)}
        .music-play-btn:hover{background:linear-gradient(135deg,#ff6476,#bd2a40);transform:scale(1.055)}
        .music-play-btn svg{display:block;stroke-width:2.8}
        .music-widget-controls{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:15px;padding:11px 10px;border:1px solid rgba(255,255,255,.075);border-radius:15px;background:rgba(255,255,255,.035)}
        .music-volume{display:flex;align-items:center;gap:7px;margin-left:auto;color:#E2E7ED}
        .music-volume input{width:82px;accent-color:#ed5265;cursor:pointer}
        .music-icon-btn:focus-visible,.music-play-btn:focus-visible,.music-mini:focus-visible{outline:2px solid #FF9AA4;outline-offset:3px}
        .music-status{margin:10px 0 0;text-align:center;font-size:10px;font-weight:600;letter-spacing:.02em;color:rgba(255,255,255,.58)}
        @keyframes music-wave{from{height:5px}to{height:23px}}
        @keyframes music-pop{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @media(max-width:760px){.music-mini{height:40px;min-width:40px;padding:0 9px;border-radius:13px}.music-mini-label{display:none}.music-mini-next,.music-mini-expand{height:40px;width:36px}.music-widget{position:fixed;top:74px;right:12px;left:auto;bottom:auto;width:min(290px,calc(100vw - 24px));max-width:calc(100vw - 24px);z-index:1500}}
        @media(prefers-reduced-motion:reduce){.music-wave.is-playing i{animation:none;height:10px}.music-widget{animation:none}.music-mini{transition:none}}
      `}</style>
    </>
  );
}
