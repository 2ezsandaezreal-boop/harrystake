import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { getLeaderboardVideos } from "@/lib/winners2";

export default function FeaturedVideosCarousel() {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [videos, setVideos] = useState<any[]>([]);

  useEffect(() => {
    const fetchVideos = async () => {
      const data = await getLeaderboardVideos();
      setVideos(data);
    };
    fetchVideos();
  }, []);

  const handleNext = () => {
    if (currentIndex === null) return;
    setCurrentIndex((prev) => (prev! + 1) % videos.length);
  };

  const handlePrev = () => {
    if (currentIndex === null) return;
    setCurrentIndex((prev) => (prev! - 1 + videos.length) % videos.length);
  };

  return (
    <div id="entertainment" className="p-6 text-white relative">
      {/* Section Title */}
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-white">Video </span>
          <span className="text-[#5d6676]">Feed</span>
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your Daily Dose of Gaming Highlights
        </p>
      </div>

      {/* Swiper Carousel */}
      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        spaceBetween={20}
        slidesPerView={1}
        breakpoints={{
          640: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
        className="max-w-5xl mx-auto"
      >
        {videos.map((video, index) => (
          <SwiperSlide key={video.id}>
            <div
              className="flex flex-col items-center"
              onClick={() => setCurrentIndex(index)}
            >
              <div className="w-full max-w-md aspect-video relative rounded-md overflow-hidden cursor-pointer">
                <iframe
                  src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                    video.videoUrl
                  )}&show_text=false`}
                  width="100%"
                  height="100%"
                  style={{ border: "none", overflow: "hidden", pointerEvents: "none" }}
                  scrolling="no"
                  frameBorder="0"
                  allowFullScreen
                  title={video.title}
                  className="rounded-md"
                ></iframe>
                {/* Title overlay inside video */}
                <div className="absolute bottom-0 left-0 w-full bg-black/60 text-white text-center py-2 text-sm md:text-base">
                  {video.title}
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Modal for Selected Video */}
      {currentIndex !== null && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-2 md:p-4"
          onClick={() => setCurrentIndex(null)}
        >
          <div
            className="bg-black rounded-2xl w-full max-w-[1200px] h-[90vh] flex flex-col md:flex-row overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Main Video Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-4 relative">
              <div className="w-full h-[60vh] md:h-full relative rounded-xl overflow-hidden">
                <iframe
                  src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                    videos[currentIndex].videoUrl
                  )}&show_text=false&autoplay=1`}
                  width="100%"
                  height="100%"
                  style={{
                    border: "none",
                    overflow: "hidden",
                  }}
                  scrolling="no"
                  frameBorder="0"
                  allowFullScreen
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  title={videos[currentIndex].title}
                  className="w-full h-full rounded-xl"
                ></iframe>

                {/* Title overlay inside video */}
              <div className="absolute top-0 left-0 w-full bg-gradient-to-b from-black/80 to-transparent text-white text-center py-2 text-lg md:text-xl">
                {videos[currentIndex].title}
              </div>

              </div>

              {/* Close Button */}
              <button
                onClick={() => setCurrentIndex(null)}
                className="absolute top-3 right-3 bg-gray-800/90 text-white rounded-full p-2 hover:bg-gray-700 z-[9999]"
              >
                ✕
              </button>

              {/* Prev / Next Buttons */}
              <button
                onClick={handlePrev}
                className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 bg-gray-800 text-white rounded-full p-3 hover:bg-gray-700 z-[1000]"
              >
                ⟨
              </button>

              <button
                onClick={handleNext}
                className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 bg-gray-800 text-white rounded-full p-3 hover:bg-gray-700 z-[1000]"
              >
                ⟩
              </button>
            </div>

            {/* More Videos (Right Column) */}
            <div className="hidden md:block w-[300px] border-l border-gray-800 overflow-y-auto p-4 space-y-4 bg-gray-950">
              {videos
                .filter((_, i) => i !== currentIndex)
                .map((video, i) => (
                  <div
                    key={video.id}
                    onClick={() => setCurrentIndex(i)}
                    className="cursor-pointer overflow-hidden hover:bg-gray-800 transition flex flex-col items-center"
                  >
                    <div className="w-full max-w-xs aspect-video relative rounded-md overflow-hidden">
                      <iframe
                        src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                          video.videoUrl
                        )}&show_text=false`}
                        width="100%"
                        height="100%"
                        style={{ border: "none", overflow: "hidden", pointerEvents: "none" }}
                        scrolling="no"
                        frameBorder="0"
                        allowFullScreen
                        title={video.title}
                        className="rounded-md"
                      ></iframe>
                      {/* Title overlay inside preview */}
                      <div className="absolute bottom-0 left-0 w-full bg-black/60 text-white text-center py-1 text-sm">
                        {video.title}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
