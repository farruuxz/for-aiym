import type { ReactNode } from 'react';
import { Cat, type CatProps } from '../components/cats/Cat';
import { BackCats, HugCats, PeekCat, RunCat } from '../components/cats/Duo';
import { Back, Props, Wear } from '../components/cats/props';

export default function Gallery() {
  const items: [string, CatProps][] = [
    ['envelope', { pose: 'hold', prop: Props.envelope, emotion: 'smile' }],
    ['heart', { pose: 'hold', prop: Props.heart, propFront: true, emotion: 'plead' }],
    ['bouquet', { pose: 'hold', prop: Props.bouquet, propFront: true, emotion: 'smile' }],
    ['parcel', { pose: 'hold', prop: Props.parcel, emotion: 'brave', wear: Wear.cap }],
    ['choco', { pose: 'hold', prop: Props.choco, propFront: true, emotion: 'wink' }],
    ['cookie', { pose: 'hold', prop: Props.cookie, propFront: true, emotion: 'blep' }],
    ['cocoa', { pose: 'hold', prop: Props.cocoa, propFront: true, emotion: 'soft' }],
    ['pillow', { pose: 'hold', prop: Props.pillow, emotion: 'soft' }],
    ['gift', { pose: 'hold', prop: Props.gift, emotion: 'star' }],
    ['map', { pose: 'hold', prop: Props.map, emotion: 'tired', back: Back.pack }],
    ['board', { pose: 'hold', prop: Props.board, emotion: 'smile', wear: Wear.glasses }],
    ['forecast', { pose: 'hold', prop: Props.forecast, emotion: 'smile' }],
    ['hourglass', { pose: 'hold', prop: Props.hourglass, propFront: true, emotion: 'calm' }],
    ['rose', { pose: 'beg', wear: Wear.rose, emotion: 'wink' }],
    ['helmet', { pose: 'open', wear: Wear.helmet, emotion: 'star' }],
    ['bowtie', { pose: 'side', wear: Wear.bowtie, emotion: 'brave' }],
    ['cape', { pose: 'up', back: Back.cape, emotion: 'brave' }],
  ];
  const Box = ({ t, children }: { t: string; children: ReactNode }) => <div style={{ textAlign: 'center', fontSize: 12 }}>{children}{t}</div>;
  return (
    <div style={{ background: 'linear-gradient(#ffe9ef,#f1e6ff)', minHeight: '100vh', padding: 16, fontFamily: 'Round' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 30, marginBottom: 30 }}>
        <HugCats /><BackCats /><RunCat /><PeekCat who="her" emotion="plead" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10 }}>
        {items.map(([t, p]) => <Box key={t} t={t}><Cat {...p} look={false} /></Box>)}
      </div>
    </div>
  );
}
