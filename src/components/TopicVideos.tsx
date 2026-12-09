"use client";

import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import type { Video } from "@/content/videos";

/**
 * Nothing is loaded from YouTube until the visitor presses play, so opening a
 * topic page does not tell YouTube anyone was here.
 */
function VideoCard({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <li className="card flex flex-col overflow-hidden">
      <div className="relative aspect-video bg-[#112b24]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-[#f5f5ef]"
          >
            <span
              aria-hidden
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#c6f0b5] text-[#112b24] transition group-hover:scale-105"
            >
              <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
            </span>
            <span className="font-serif text-lg font-semibold leading-snug">{video.title}</span>
            <span className="sr-only">Play video</span>
            <span className="text-sm text-[#f5f5ef]/70">Plays from YouTube</span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-semibold text-ink-faint">{video.by}</p>
        <p className="mb-2 text-base text-ink-soft">{video.why}</p>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link mt-auto inline-flex items-center gap-1 self-start text-base"
        >
          Open on YouTube
          <ArrowUpRight aria-hidden className="h-4 w-4" />
        </a>
      </div>
    </li>
  );
}

export default function TopicVideos({ videos }: { videos: Video[] }) {
  if (videos.length === 0) return null;
  return (
    <section aria-labelledby="watch-h" className="mt-14">
      <h2 id="watch-h" className="text-2xl mb-2">Watch</h2>
      <p className="text-ink-soft mb-6 max-w-3xl">
        Good explainers from researchers and public health bodies. They are made by others and have
        not been through our accuracy check, so treat them as an introduction, not the last word.
      </p>
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} />
        ))}
      </ul>
    </section>
  );
}
