import PublicWebinarRoom from "@/src/components/courses/PublicWebinarRoom";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Webinar Room | AutoAds",
  description: "Join interactive masterclass stream with live discussion.",
};
export const dynamic = "force-dynamic";
export default async function PublicWebinarPage({
  searchParams,
}: {
  params: any;
  searchParams: any;
}) {
  const sp = await searchParams;
  const isPip = sp?.pip === "true";

  if (isPip) {
    const ytId = (sp?.v as string) || "";
    const startSec = (sp?.start as string) || "0";
    const videoUrl = (sp?.src as string) || "";
    const videoType = (sp?.type as string) || (ytId ? "youtube" : "upload");

    return (
      <div style={{ width: "100vw", height: "100vh", margin: 0, padding: 0, background: "#000", overflow: "hidden", position: "relative" }}>
        {videoType === "youtube" && ytId ? (
          <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
            <iframe
              id="pip-yt"
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1&start=${startSec}`}
              style={{
                width: "135%",
                height: "135%",
                position: "absolute",
                top: "-17.5%",
                left: "-17.5%",
                transform: "scale(1.15)",
                border: 0,
                pointerEvents: "none",
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {/* Click shield: click anywhere unmutes and ensures playing */}
            <div
              id="click-shield"
              style={{ position: "absolute", inset: 0, zIndex: 10, cursor: "pointer" }}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  (function() {
                    var frame = document.getElementById('pip-yt');
                    var send = function(func, args) {
                      if (frame && frame.contentWindow) {
                        try {
                          frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || '' }), '*');
                        } catch(e) {}
                      }
                    };
                    var times = [50, 150, 300, 600, 1000, 1500, 2500];
                    times.forEach(function(d) {
                      setTimeout(function() {
                        send('seekTo', [${startSec}, true]);
                        send('playVideo');
                        send('unMute');
                        send('setVolume', [100]);
                      }, d);
                    });
                    var shield = document.getElementById('click-shield');
                    if (shield) {
                      shield.addEventListener('click', function() {
                        send('unMute');
                        send('setVolume', [100]);
                        send('playVideo');
                      });
                    }
                  })();
                `,
              }}
            />
          </div>
        ) : (
          <video
            src={videoUrl}
            autoPlay
            playsInline
            controls={false}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        )}
      </div>
    );
  }

  return <PublicWebinarRoom />;
}
