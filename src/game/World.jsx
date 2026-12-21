import Ground from "./Ground";
import WelcomeSection from "./WelcomeSection";
import AboutSection from "./AboutSection";
import BackgroundDecorations from "./BackgroundDecorations";
import ExperienceSection from "./ExperienceSection";

function World({ trainRef, rideState, onRideStart, onRideComplete }) {
  return (
    <>
      <BackgroundDecorations />
      <WelcomeSection />
      <AboutSection />
      <ExperienceSection
        trainRef={trainRef}
        rideState={rideState}
        onRideStart={onRideStart}
        onRideComplete={onRideComplete}
      />
      <Ground />
    </>
  );
}

export default World;
