"use client";

import Hls from "hls.js";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function Home() {
  const videoRef = useRef(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const storedEmail = localStorage.getItem("email");
    if (storedEmail) setEmail(storedEmail);
  }, []);

  useEffect(() => {
    const startStream = async () => {
      await fetch("http://localhost:8000/start_stream"); // start ffmpeg
      const video = videoRef.current;
      const hlsUrl = `http://localhost:8000/hls/index.m3u8?t=${Date.now()}`;

      if (video && video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = hlsUrl;
      } else if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(hlsUrl);
        hls.attachMedia(video);
      } else {
        console.error("HLS not supported in this browser");
      }
    };

    startStream();
  }, []);

  return (
    <div className="bg-zinc-100 h-screen overflow-y-scroll px-[200px] py-[100px] flex flex-col gap-20">
      <h2 className="text-7xl w-full text-center">
        Stream Your Camera <br />
        with power of AI{" "}
      </h2>
      <div className="w-full h-[700px] bg-black">
        <video autoPlay ref={videoRef} controls className="w-full h-full" />
      </div>
      <div className="w-full  flex justify-center">
        {" "}
        <Link
          href={email ? "/home" : "/login"}
          className="text-center bg-blue-400 hover:bg-blue-500 hover:cursor-pointer px-24 text-xl rounded-md shadow-2xl py-2"
        >
          Try your stream
        </Link>
      </div>
    </div>
  );
}
