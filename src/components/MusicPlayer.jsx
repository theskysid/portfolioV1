import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { GripHorizontal, RotateCcw } from 'lucide-react';
import { useFloatingPanel } from '../hooks/useFloatingPanel';
import { playlist } from '../data/playlist';

const formatTime = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export default function MusicPlayer() {
  const floating = useFloatingPanel();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [compact, setCompact] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(playlist[0].duration);
  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef(null);
  const track = playlist[index];
  const demo = !track.src;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track.src) return;
    let cancelled = false;
    if (playing) {
      const request = audio.play();
      request?.catch(() => {
        if (!cancelled) {
          setPlaying(false);
          setError('Unable to play this track. Try again.');
        }
      });
    } else audio.pause();
    return () => { cancelled = true; };
  }, [playing, track]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted, track]);

  useEffect(() => {
    if (!playing || !demo) return;
    const timer = window.setInterval(() => setElapsed(time => (time + 1) % track.duration), 1000);
    return () => window.clearInterval(timer);
  }, [playing, demo, track.duration]);

  function changeTrack(direction) {
    const next = (index + direction + playlist.length) % playlist.length;
    setIndex(next);
    setElapsed(0);
    setDuration(playlist[next].duration);
    setError('');
  }
  function seek(event) {
    const time = Number(event.target.value);
    setElapsed(time);
    if (!demo && audioRef.current) audioRef.current.currentTime = time;
  }
  function togglePlayback() {
    setError('');
    setPlaying(value => !value);
  }

  return (
    <aside ref={floating.panelRef} style={floating.style} className={`music-player ${floating.dragging ? 'is-dragging' : ''} ${compact ? 'is-compact' : ''} ${playing ? 'is-playing' : ''}`} aria-label="Studio music player">
      {track.src && <audio ref={audioRef} src={track.src} preload="metadata" onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onLoadedMetadata={event => { if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration); }} onEnded={() => changeTrack(1)} onError={() => { setPlaying(false); setError('Track unavailable. Please try another.'); }} />}
      <div className="player-heading mono"><button className="player-drag-handle" {...floating.handleProps} aria-label="Move music player. Drag or use arrow keys; Home resets position." title="Drag to move · Arrow keys to reposition"><GripHorizontal size={13} /><span>SR.FM — A LITTLE BACKGROUND MUSIC</span></button><div className="player-window-controls">{floating.moved && <button className="icon-button" onClick={floating.reset} aria-label="Reset music player position"><RotateCcw size={12} /></button>}<button className="icon-button" onClick={() => setCompact(!compact)} aria-label={compact ? 'Expand music player' : 'Minimize music player'} aria-expanded={!compact}>{compact ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></div></div>
      <div className="player-main"><div className="mini-record" aria-hidden="true"><span>{track.side}</span></div><div className="track-info"><strong>{track.title}</strong><span>{demo ? 'Silent preview · music coming soon' : track.artist}</span></div><button className="play-button" onClick={togglePlayback} aria-label={playing ? 'Pause playback' : demo ? 'Play silent preview' : 'Play music'}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button></div>
      <div className="player-expanded" hidden={compact}><div className="player-spectrum" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--bar-height': `${18 + ((i * 17 + 11) % 31)}px`, '--bar-delay': `${-i * 0.09}s` }} />)}</div><div className="seek-row"><input aria-label="Track position" type="range" min="0" max={duration} step="1" value={Math.min(elapsed, duration)} onChange={seek} style={{ '--progress': `${elapsed / duration * 100}%` }} /><div className="track-time mono"><span>{formatTime(elapsed)}</span><span>{formatTime(duration)}</span></div></div><div className="player-bottom"><span className="mono side-label">SIDE {track.side} <span className="equalizer" aria-hidden="true"><i /><i /><i /><i /></span></span><div className="transport"><button className="icon-button" aria-label="Previous track" onClick={() => changeTrack(-1)}><SkipBack size={15} fill="currentColor" /></button><button className="icon-button" aria-label="Next track" onClick={() => changeTrack(1)}><SkipForward size={15} fill="currentColor" /></button></div><div className="volume-control"><button className="icon-button" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={() => setMuted(!muted)}>{muted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}</button><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume} onChange={event => { setVolume(Number(event.target.value)); setMuted(false); }} /></div></div></div>
      {error && <p className="player-error" role="alert">{error}</p>}
    </aside>
  );
}
