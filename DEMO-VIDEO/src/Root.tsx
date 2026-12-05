import { Composition, Folder } from "remotion";
import { MediBridgeDemo } from "./MediBridgeDemo";
import { Blood } from "./scenes/Blood";
import { Bridges } from "./scenes/Bridges";
import { Explain } from "./scenes/Explain";
import { Family } from "./scenes/Family";
import { Inclusive } from "./scenes/Inclusive";
import { Intro } from "./scenes/Intro";
import { More } from "./scenes/More";
import { Outro } from "./scenes/Outro";
import { Problem } from "./scenes/Problem";
import { Timeline } from "./scenes/Timeline";
import { Trust } from "./scenes/Trust";
import { ThumbnailDoel, ThumbnailEveryone, ThumbnailPapers, ThumbnailScreens } from "./Thumbnails";

// The film, each scene on its own so it can be opened and edited by itself, and the cover images.
export const RemotionRoot = () => {
  return (
    <>
      <Composition id="MediBridgeDemo" component={MediBridgeDemo} width={1920} height={1080} fps={30} durationInFrames={5308} />
      <Folder name="Scenes">
        <Composition id="Intro" component={Intro} width={1920} height={1080} fps={30} durationInFrames={448} />
        <Composition id="Problem" component={Problem} width={1920} height={1080} fps={30} durationInFrames={537} />
        <Composition id="Bridges" component={Bridges} width={1920} height={1080} fps={30} durationInFrames={326} />
        <Composition id="Timeline" component={Timeline} width={1920} height={1080} fps={30} durationInFrames={537} />
        <Composition id="Explain" component={Explain} width={1920} height={1080} fps={30} durationInFrames={387} />
        <Composition id="Family" component={Family} width={1920} height={1080} fps={30} durationInFrames={571} />
        <Composition id="Blood" component={Blood} width={1920} height={1080} fps={30} durationInFrames={496} />
        <Composition id="More" component={More} width={1920} height={1080} fps={30} durationInFrames={449} />
        <Composition id="Inclusive" component={Inclusive} width={1920} height={1080} fps={30} durationInFrames={985} />
        <Composition id="Trust" component={Trust} width={1920} height={1080} fps={30} durationInFrames={429} />
        <Composition id="Outro" component={Outro} width={1920} height={1080} fps={30} durationInFrames={293} />
      </Folder>
      <Folder name="Thumbnails">
        <Composition id="Thumbnail-Doel" component={ThumbnailDoel} width={1920} height={1080} fps={30} durationInFrames={240} />
        <Composition id="Thumbnail-Papers" component={ThumbnailPapers} width={1920} height={1080} fps={30} durationInFrames={240} />
        <Composition id="Thumbnail-Screens" component={ThumbnailScreens} width={1920} height={1080} fps={30} durationInFrames={240} />
        <Composition id="Thumbnail-Everyone" component={ThumbnailEveryone} width={1920} height={1080} fps={30} durationInFrames={240} />
      </Folder>
    </>
  );
};
