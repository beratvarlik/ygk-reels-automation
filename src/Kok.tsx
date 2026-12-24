import {Composition, staticFile} from 'remotion';
import {Reel} from './Reel';
import type {Video} from './tema';

export const Kok = () => (
  <Composition
    id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={900}
    defaultProps={{id: 'stack-nedir', video: null as Video | null}}
    calculateMetadata={async ({props}) => {
      const video: Video = await (await fetch(staticFile(`uretim/${props.id}.json`))).json();
      return {durationInFrames: video.kare, props: {...props, video}};
    }}
  />
);
