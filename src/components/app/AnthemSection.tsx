import { useState, useRef, useEffect } from "react";
import { Copy, Music, RefreshCcw, Volume2, Play, Pause, RotateCcw, Youtube, ExternalLink, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateAnthem, generateAnthemAudio, pollAnthemAudio, searchYoutube } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { EmptyState } from "./Identity";
import { toast } from "sonner";

export function AnthemSection() {
  const { anthem, setAnthem, form } = useApp();
  const [loading, setLoading] = useState(false);

  // Audio generation state
  const [audioJobId, setAudioJobId] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<"idle" | "generating" | "ready" | "failed">("idle");
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  // Custom audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  // YouTube references
  const [ytVideos, setYtVideos] = useState<any[]>([]);
  const [ytLoading, setYtLoading] = useState(false);

  // Auto-fetch YouTube videos when anthem changes
  useEffect(() => {
    if (anthem) {
      fetchYoutubeRefs();
      // Reset audio states when a new team is generated
      setAudioUrl(null);
      setAudioStatus("idle");
      setAudioProgress(0);
      setAudioJobId(null);
      setIsPlaying(false);
    }
  }, [anthem?.title]);

  const fetchYoutubeRefs = async () => {
    if (!anthem) return;
    setYtLoading(true);
    try {
      const res = await searchYoutube(`${anthem.title} sports anthem reference`);
      setYtVideos(res.videos || []);
    } catch (e) {
      console.error("YouTube fetch error", e);
    } finally {
      setYtLoading(false);
    }
  };

  const regen = async () => {
    setLoading(true);
    try {
      const a = await generateAnthem(form);
      setAnthem(a);
      toast.success("Anthem lyrics regenerated");
    } catch (e: any) {
      toast.error(e.message || "Failed to generate anthem lyrics");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!anthem) return;
    await navigator.clipboard.writeText(
      `${anthem.title}\n\n${anthem.verses.join("\n\n")}\n\nChorus:\n${anthem.chorus}`
    );
    toast.success("Lyrics copied to clipboard");
  };

  // Audio generation triggering
  const handleGenerateAudio = async () => {
    if (!anthem) return;
    setAudioStatus("generating");
    setAudioProgress(5);
    setAudioUrl(null);

    try {
      const res = await generateAnthemAudio(
        anthem.chorus,
        form.anthemVibe,
        anthem.title
      );
      setAudioJobId(res.jobId);
      
      if (res.status === "ready" && res.audioUrl) {
        setAudioUrl(res.audioUrl);
        setAudioStatus("ready");
        toast.success("Anthem audio produced instantly!");
      } else {
        // Start polling
        startPolling(res.jobId);
      }
    } catch (err: any) {
      setAudioStatus("failed");
      toast.error(err.message || "Failed to start audio generation");
    }
  };

  const startPolling = (jobId: string) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      if (attempts > 30) {
        clearInterval(interval);
        setAudioStatus("failed");
        toast.error("Audio generation timed out. Try again.");
        return;
      }

      try {
        const statusRes = await pollAnthemAudio(jobId);
        if (statusRes.progress) {
          setAudioProgress(statusRes.progress);
        }
        
        if (statusRes.status === "ready" && statusRes.audioUrl) {
          clearInterval(interval);
          setAudioUrl(statusRes.audioUrl);
          setAudioStatus("ready");
          setAudioProgress(100);
          toast.success("Anthem audio generation complete!");
        } else if (statusRes.status === "failed") {
          clearInterval(interval);
          setAudioStatus("failed");
          toast.error("Anthem audio generation failed on host.");
        }
      } catch (err) {
        console.error("Error polling audio job", err);
      }
    }, 1500);
  };

  // Audio player controls
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(e => console.error("Playback error", e));
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const time = parseFloat(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <section id="anthem" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 05" title="Anthem Studio" kicker="Generate high-energy stadium anthems using audio AI models, complete with custom playback and real YouTube reference tracks." />

        {!anthem ? (
          <EmptyState message="No anthem yet — generate the team to unlock the chant." />
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr,1fr]">
            
            {/* Anthem lyrics display */}
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Lyrics</div>
                  <h3 className="font-display text-3xl sm:text-4xl">{anthem.title}</h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Music className="h-5 w-5" />
                </div>
              </div>
              
              <div className="mt-5 flex flex-wrap gap-1.5">
                {anthem.tones.map((t) => (
                  <span key={t} className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] uppercase tracking-wider">{t}</span>
                ))}
              </div>

              <div className="mt-6 space-y-5">
                {anthem.verses.map((v, i) => (
                  <div key={i} className="rounded-xl border border-border bg-background p-4">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Verse {i + 1}</div>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{v}</pre>
                  </div>
                ))}
                
                <div className="rounded-xl border border-crimson/50 bg-gradient-to-br from-[color-mix(in_oklab,var(--crimson)_18%,var(--surface))] to-surface p-4">
                  <div className="text-[10px] uppercase tracking-widest text-crimson">Chorus hook (stadium scream)</div>
                  <pre className="mt-2 whitespace-pre-wrap font-display text-2xl leading-snug font-bold">{anthem.chorus}</pre>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={copy} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent transition">
                  <Copy className="h-4 w-4" /> Copy Lyrics
                </button>
                <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent transition disabled:opacity-60">
                  <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Regenerate Lyrics
                </button>
              </div>
            </div>

            {/* Audio production controls */}
            <div className="space-y-6">
              
              {/* AI Generation workflow card */}
              <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-crimson text-primary-foreground">
                    <Volume2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold">Audio Production Studio</h4>
                    <p className="text-xs text-muted-foreground">Compose a high-impact stadium chant</p>
                  </div>
                </div>

                {audioStatus === "idle" && (
                  <div className="space-y-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Generate a real audio performance of your franchise anthem. 
                      Our audio pipelines compose custom riffs and vocal layers based on your team vibe: <strong>{form.anthemVibe}</strong>.
                    </p>
                    <button
                      onClick={handleGenerateAudio}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition shadow-lg shadow-primary/20"
                    >
                      <Sparkles className="h-4 w-4" /> Generate Anthem Audio Track
                    </button>
                  </div>
                )}

                {audioStatus === "generating" && (
                  <div className="space-y-4 py-4 text-center">
                    <div className="relative flex h-14 w-14 mx-auto items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                      <Music className="absolute h-5 w-5 text-primary animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-foreground font-display">Producing Audio Track...</div>
                      <div className="text-xs text-muted-foreground">Assembling stadium crowd & beat layers</div>
                    </div>
                    <div className="w-full bg-accent rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-muted-foreground">{audioProgress}% complete</div>
                  </div>
                )}

                {audioStatus === "failed" && (
                  <div className="space-y-4 py-2">
                    <div className="text-sm text-crimson bg-crimson/10 border border-crimson/20 rounded-lg p-3 text-center">
                      Failed to compile audio track. The API backend returned a transient error.
                    </div>
                    <button
                      onClick={handleGenerateAudio}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition"
                    >
                      <RefreshCcw className="h-4 w-4" /> Retry Audio Generation
                    </button>
                  </div>
                )}

                {audioStatus === "ready" && audioUrl && (
                  <div className="space-y-5 animate-in fade-in duration-500">
                    <audio 
                      ref={audioRef}
                      src={audioUrl}
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onEnded={handleAudioEnded}
                      className="hidden"
                    />

                    {/* Premium Audio Player Control Panel */}
                    <div className="rounded-xl border border-border bg-background p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-primary">Anthem Player</span>
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">120 BPM · STEREO</span>
                      </div>

                      {/* Title display */}
                      <div className="text-sm font-bold truncate text-foreground font-display">{anthem.title}</div>

                      {/* Playback Controls */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlay}
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 transition shadow-md shadow-primary/10"
                        >
                          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-primary-foreground ml-0.5" />}
                        </button>
                        
                        {/* Progress slider */}
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[10px] font-mono w-8 text-right text-muted-foreground">
                            {formatTime(currentTime)}
                          </span>
                          <input
                            type="range"
                            min="0"
                            max={duration || 100}
                            value={currentTime}
                            onChange={handleSeek}
                            className="flex-1 h-1.5 rounded-lg bg-accent appearance-none cursor-pointer accent-primary"
                          />
                          <span className="text-[10px] font-mono w-8 text-muted-foreground">
                            {formatTime(duration)}
                          </span>
                        </div>
                      </div>

                      {/* Volume & Details */}
                      <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                        <div className="flex items-center gap-2 text-muted-foreground w-1/2">
                          <Volume2 className="h-4 w-4 shrink-0" />
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={volume}
                            onChange={handleVolumeChange}
                            className="w-full h-1 bg-accent rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                        </div>
                        <button 
                          onClick={() => {
                            if (audioRef.current) {
                              audioRef.current.currentTime = 0;
                              setCurrentTime(0);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Restart
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                      <span>Provider: Replicate MusicGen</span>
                      <a href={audioUrl} target="_blank" rel="noreferrer" className="flex items-center gap-0.5 text-primary hover:underline font-semibold">
                        Download Audio <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* YouTube references card */}
              <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <Youtube className="h-5 w-5 text-[#ff0000]" />
                  <h4 className="font-display text-lg font-bold">Stadium Vibe References</h4>
                </div>

                {ytLoading ? (
                  <div className="space-y-3 py-2">
                    <div className="h-10 bg-accent rounded animate-pulse" />
                    <div className="h-10 bg-accent rounded animate-pulse" />
                  </div>
                ) : ytVideos.length > 0 ? (
                  <div className="grid gap-3">
                    {ytVideos.map((video) => (
                      <a 
                        key={video.videoId} 
                        href={`https://www.youtube.com/watch?v=${video.videoId}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="group flex gap-3 rounded-xl border border-border bg-background p-2.5 transition hover:bg-accent hover:border-primary/30"
                      >
                        <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-accent">
                          <img 
                            src={video.thumbnail} 
                            alt={video.title} 
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex flex-col justify-center min-w-0">
                          <div className="text-xs font-semibold leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors">
                            {video.title}
                          </div>
                          <div className="mt-1 text-[10px] text-muted-foreground truncate">
                            {video.channelTitle}
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground text-center py-4">
                    No reference videos available.
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </div>
    </section>
  );
}
