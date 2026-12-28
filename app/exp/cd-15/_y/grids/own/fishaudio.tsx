import { at, beats, cuts, kept, Page, rnd, Sheet, Wave, type Own } from './kit';

const S = 'fishaudio', cut = cuts(S, 7, 20), k4 = kept(S), MARK = [3, 25, 47, 66, 88, 110];
const items = [cut[0], k4[0], cut[1], cut[2], cut[3], k4[1], cut[4], cut[5], k4[2], cut[6], k4[3]].map((t) => ({ t, keep: k4.includes(t) }));
const loud = (i: number) => (0.25 + 0.75 * rnd(i)) * (0.35 + 0.65 * Math.abs(Math.sin(i / 7.3))) * (i % 22 < 2 ? 0.15 : 1);

export const FISH_OWN: Own = {
  aha: (
    <Sheet k={3} name="fi-call" turn={8.8} label="The aha: a live call to Tony’s Pizza, answered in under half a second">
      <p className="fi-who">Tony’s Pizza<span>Answers in 0.42 s</span></p>
      <Wave className="fi-wave" bars={Array.from({ length: 25 }, (_, i) => 16 + 200 * Math.sin((i / 24) * Math.PI) * (0.3 + 0.7 * rnd(i + 9)))} />
      <p className="fi-said" {...at(0.4)}>“Holaaa, Tony’s Pizza.”</p><p className="fi-said is-ai" {...at(1.1)}>“Is that Shijia, like S-H-I-J-I-A?”<small>0.36 s</small></p>
      <div className="fi-keys"><i>Mute</i><i>Keypad</i><i>Speaker</i></div><b>End</b>
    </Sheet>
  ),
  line: (
    <Sheet k={7} name="fi-track" turn={18} label="The film’s beats marked along its voice track">
      <svg viewBox="0 0 1120 368" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 132 }, (_, i) => { const h = 8 + 150 * loud(i); return <rect key={i} x={36 + i * 8} y={226 - h / 2} width="4" height={h} rx="2" fill={i < 47 ? '#8fd0a5' : i < 110 ? '#f0bd5a' : '#f3efe4'} />; })}
        {beats(S, [1, 4, 8, 9, 15, 17]).map((b, i) => { const x = 38 + MARK[i] * 8; return <g key={b.t} {...at(0.2 + i * 0.22)}><path d={`M${x} 56V330`} stroke="#f3efe4" strokeOpacity="0.4" strokeWidth="1.5" /><text x={x + 10} y="70">{b.title}</text><text className="dim" x={x + 10} y="94">{b.t}</text></g>; })}
        <path className="fi-head" d="M36 120V332" stroke="#fff" strokeWidth="2.5" />
      </svg>
    </Sheet>
  ),
  mac: (
    <Sheet k={6} name="fi-aha" label="The aha, 0:08 of the film: “Fish Audio is cloning my voice in real time”">
      <h3>Fish Audio is cloning my voice <em {...at(0.5)}>in real time</em></h3>
    </Sheet>
  ),
  jam: (
    <Sheet k={5} name="fi-bill" label={`The launch ideas as an order receipt, all void but four: ${kept(S).join(', ')}`}>
      <header>FISH AUDIO S2.1<span>Launch ideas, no. 412</span></header>
      <ul>{items.map(({ t, keep }, i) => <li key={t} data-keep={keep || undefined} {...at(0.1 + i * 0.12)}>{t}<span>{keep ? '1' : 'VOID'}</span></li>)}</ul>
      <footer>Kept<span>4</span></footer>
    </Sheet>
  ),
  board: (
    <Sheet k={8} name="fi-four" label="Four pencil storyboard pages: the ring fills, the order, the call, the delivery">
      {(['03', '08', '09', '15'] as const).map((n, i) => <figure key={n} {...at(0.1 + i * 0.2)}><Page slug={S} n={n} /></figure>)}
    </Sheet>
  ),
};
