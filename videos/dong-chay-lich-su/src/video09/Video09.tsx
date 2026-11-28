import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {fonts} from '../lib/theme';
import {
	B52Scene, BigQScene, ChapterScene, ClockScene, CountScene, CreditsScene, FleetScene, GoalsScene, IconSplitScene, LedgerScene, MemorialScene, OutroScene, PhotoScene,
	QuoteScene, ReasonsScene, RedbookScene, SamScene, SplitScene, TimelineScene, TreatyScene, VersusScene, NightsScene, WordScene,
} from './Graphics';
import {K, SceneProps, clamp, ease} from './lib';
import {MapView} from './MapView';
import timeline from './timeline.json';

const XFADE = 9;

const MainTitle: React.FC<SceneProps> = (p) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 4, fps, config: {damping: 200}, durationInFrames: 30});
	return (
		<AbsoluteFill>
			<MapView {...p} v={{view: 'hanoi', night: true, cam: [[0, 105.85, 21.035, 0.7]], drift: [105.85, 21.035, 0.8], layers: [{k: 'siren', at: 0, lon: 105.852, lat: 21.028}]}} />
			<AbsoluteFill style={{background: 'rgba(5,6,9,0.45)'}} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 118, color: '#fff', letterSpacing: 2, opacity: s, transform: `scale(${1.15 - 0.15 * s})`, textShadow: `0 0 60px ${K.vn}`}}>
					ĐIỆN BIÊN PHỦ TRÊN KHÔNG
				</div>
				<div style={{marginTop: 18, fontFamily: fonts.sans, fontWeight: 800, fontSize: 56, color: K.gold, opacity: ease(frame, 14, 16)}}>Hà Nội, 18–29/12/1972</div>
				<div style={{marginTop: 24, fontFamily: fonts.sans, fontWeight: 600, fontSize: 44, color: K.text, opacity: ease(frame, 26, 16)}}>Vì sao B-52 không khuất phục được Hà Nội?</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const VIEWS: Record<string, React.FC<SceneProps>> = {
	map: MapView, photo: PhotoScene, chapter: ChapterScene, maintitle: MainTitle, count: CountScene, versus: VersusScene, nights: NightsScene, timeline: TimelineScene,
	treaty: TreatyScene, quote: QuoteScene, clock: ClockScene, fleet: FleetScene, b52: B52Scene, sam: SamScene, redbook: RedbookScene, split: SplitScene, bigq: BigQScene,
	iconsplit: IconSplitScene, ledger: LedgerScene, word: WordScene, memorial: MemorialScene, reasons: ReasonsScene, goals: GoalsScene, outro: OutroScene, credits: CreditsScene,
};

type Scene = {id: string; from: number; duration: number; visual: any; marks: number[]};

const FadeIn: React.FC<{children: React.ReactNode; on: boolean}> = ({children, on}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: on ? interpolate(frame, [0, XFADE], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const Subtitles: React.FC = () => {
	const frame = useCurrentFrame();
	const sub = timeline.subs.find((s) => frame >= s.from && frame < s.to);
	if (!sub) return null;
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 54}}>
			<div style={{maxWidth: 1560, padding: '8px 24px', borderRadius: 8, background: 'rgba(6,7,9,0.72)', textAlign: 'center', fontFamily: fonts.sans, fontWeight: 600, fontSize: 40,
				lineHeight: 1.3, color: '#fff'}}>
				{sub.text}
			</div>
		</AbsoluteFill>
	);
};

const Badges: React.FC = () => {
	const frame = useCurrentFrame();
	const b = timeline.badges.find((s) => frame >= s.from && frame < s.to);
	if (!b) return null;
	const a = interpolate(frame, [b.from, b.from + 8, b.to - 8, b.to], [0, 1, 1, 0], clamp);
	return (
		<div style={{position: 'absolute', right: 80, top: 64, opacity: a, fontFamily: fonts.sans, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: '#fff', background: b.color,
			padding: '8px 18px', borderRadius: 6}}>
			{b.text}
		</div>
	);
};

export const Video09: React.FC = () => {
	const scenes = timeline.scenes as Scene[];
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: K.bg0}}>
			{scenes.map((s, i) => {
				const View = VIEWS[s.visual.type];
				if (!View) throw new Error(`Không có cảnh loại ${s.visual.type}`);
				return (
					<Sequence key={s.id} from={s.from} durationInFrames={s.duration + (i < scenes.length - 1 ? XFADE : 0)} name={`${s.id} ${s.visual.type}`}>
						<FadeIn on={i > 0}>
							<View v={s.visual} duration={s.duration} marks={s.marks} />
						</FadeIn>
					</Sequence>
				);
			})}
			<Badges />
			<Subtitles />
			<div style={{position: 'absolute', right: 40, bottom: 16, fontFamily: fonts.sans, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: K.text, opacity: 0.45}}>DÒNG CHẢY LỊCH SỬ</div>
			<div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${(frame / timeline.durationInFrames) * 100}%`, background: K.vn, opacity: 0.85}} />
		</AbsoluteFill>
	);
};
