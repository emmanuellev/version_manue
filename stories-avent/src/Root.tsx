import {Composition} from 'remotion';
import {Story8Exercice, Story8SaisTu, DUREE_EXERCICE, DUREE_SAIS_TU} from './Stories';

export const Root = () => (
  <>
    <Composition id="Story8Exercice" component={Story8Exercice} durationInFrames={DUREE_EXERCICE} fps={30} width={1080} height={1920} />
    <Composition id="Story8SaisTu" component={Story8SaisTu} durationInFrames={DUREE_SAIS_TU} fps={30} width={1080} height={1920} />
  </>
);
