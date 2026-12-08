"use client";

import Campus from "@/components/Campus";
import Enroll from "@/components/Enroll";
import OpenDay from "@/components/OpenDay";

import GlobalAlliance from "@/components/GlobalAlliance";
import Hero from "@/components/HeroSection";
import InfoBox from "@/components/InfoBox";

import Programs from "@/components/Programs";
import Question from "@/components/Question";
import VideoSpotlight from "@/components/VideoSpotlight";
import Work from "@/components/Work";

const HomeClient = () => {
  return (
    <div>
      <Hero />
      <GlobalAlliance />
      {/* <Partners /> */}
      <Work />
      <InfoBox />
      <Programs />
      <VideoSpotlight />
      <Campus />
      <Enroll />
      <OpenDay />
      <Question />
      {/* <Footer /> */}
    </div>
  );
};

export default HomeClient;
