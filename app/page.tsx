import { Opening } from "@/components/home/Opening";
import { Services } from "@/components/home/Services";
import { Transformation } from "@/components/home/Transformation";
import { Principles } from "@/components/home/Principles";
import { AiSpotlight } from "@/components/home/AiSpotlight";
import { People } from "@/components/home/People";
import { Process } from "@/components/home/Process";
import { BigCta, Faq, Location, Reviews } from "@/components/home/Closing";

export default function HomePage() {
  return (
    <>
      <Opening />
      <Services />
      <Transformation />
      <Principles />
      <AiSpotlight />
      <People />
      <Process />
      <Reviews />
      <Faq />
      <BigCta />
      <Location />
    </>
  );
}
