"use client";
import { MotionConfig } from "motion/react";
import AdBanner from "./AdBanner";
import DishPicker from "./DishPicker";
import TrendingSpots from "./TrendingSpots";

// Sidebar banner: a rotating spot ad on top, the "don't know what to eat?" picker at the bottom,
// and a trending list in between that shrinks away as the picker grows.
export default function Banner() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sticky top-20 flex flex-col gap-3 py-4 lg:min-h-[calc(100dvh-5rem)]">
        <AdBanner />
        <TrendingSpots />
        <DishPicker />
      </div>
    </MotionConfig>
  );
}
