import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts, H, W} from '../lib/theme';
import {B52, Backdrop, Head, K, SceneProps, Source, clamp, col, ease, fmt, rand, stepFrame, useStep} from './lib';

const CountUp: React.FC<{v: number; start: number; len?: number; pre?: string}> = ({v, start, len = 45, pre = ''}) => {
	const frame = useCurrentFrame();
	const n = interpolate(frame, [start, start + len], [0, v], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<>
			{pre}
			{fmt(n)}
		</>
	);
};

// ───────── Ảnh tư liệu
export const PhotoScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const t = interpolate(frame, [0, duration], [0, 1], clamp);
	const [fx, fy] = v.focus ?? [0.5, 0.5];
	let scale = 1.05 + 0.1 * t;
	let tx = 0;
	if (v.kb === 'out') scale = 1.16 - 0.1 * t;
	if (v.kb === 'left') tx = 40 - 80 * t;
	if (v.kb === 'right') tx = -40 + 80 * t;
	const src = staticFile(`video09/img/${v.img}.jpg`);
	const capIn = ease(frame, 10, 18);
	return (
		<AbsoluteFill style={{background: K.bg0, overflow: 'hidden'}}>
			<Img src={src} style={{position: 'absolute', inset: -60, width: W + 120, height: H + 120, objectFit: 'cover', filter: 'blur(36px) brightness(0.4)'}} />
			<AbsoluteFill style={{transform: `translateX(${tx}px) scale(${scale})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
				<Img src={src} style={{width: W, height: H, objectFit: v.fit ? 'contain' : 'cover', filter: 'contrast(1.05) saturate(0.85)'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.7) 100%)'}} />
			<Img src={staticFile('common/grain.png')} style={{position: 'absolute', inset: 0, width: W, height: H, opacity: 0.14, mixBlendMode: 'overlay'}} />
			<div style={{position: 'absolute', left: 80, top: 64, opacity: capIn, maxWidth: 1300}}>
				<div style={{display: 'inline-block', fontFamily: fonts.sans, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: K.bg0, background: K.gold, padding: '6px 14px', borderRadius: 4}}>
					{(v.tag ?? '').toUpperCase()}
				</div>
				<div style={{marginTop: 12, fontFamily: fonts.sans, fontWeight: 600, fontSize: 30, color: K.text, textShadow: '0 2px 12px #000', lineHeight: 1.3}}>{v.caption}</div>
				<div style={{marginTop: 6, fontFamily: fonts.sans, fontSize: 20, color: K.dim, textShadow: '0 2px 8px #000'}}>{v.credit ?? 'Ảnh Không quân Mỹ · Public domain'}</div>
			</div>
		</AbsoluteFill>
	);
};

// ───────── Thẻ chương
export const ChapterScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame, fps, config: {damping: 200}, durationInFrames: 26});
	const line = ease(frame, 6, 30);
	const fly = interpolate(frame, [0, duration], [-200, W + 200]);
	return (
		<AbsoluteFill>
			<Backdrop glow="#2a2023" />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<B52 x={fly} y={250} size={160} angle={90} color="#ffffff" opacity={0.06} />
				<line x1={W / 2 - 360 * line} x2={W / 2 + 360 * line} y1={H / 2 + 8} y2={H / 2 + 8} stroke={K.vn} strokeWidth={4} />
			</svg>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, letterSpacing: 12, color: K.gold, opacity: s, marginBottom: 70}}>{v.kicker.toUpperCase()}</div>
				<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 96, color: K.text, opacity: s, transform: `translateY(${(1 - s) * 24}px)`, textAlign: 'center', marginTop: -10}}>
					{v.title}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ───────── Đếm số lớn
export const CountScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const off = v.stepOffset ?? 0;
	const items: any[] = v.items;
	const big = items.length === 1 ? 260 : 190;
	return (
		<AbsoluteFill>
			{v.bg ? (
				<AbsoluteFill>
					<Img src={staticFile(`video09/img/${v.bg}.jpg`)} style={{width: W, height: H, objectFit: 'cover', filter: 'brightness(0.32) saturate(0.6) blur(2px)',
						transform: `scale(${1.05 + frame / 3000})`}} />
				</AbsoluteFill>
			) : (
				<Backdrop glow={v.solemn ? '#1d1f24' : '#262a31'} />
			)}
			<Head kicker={v.title} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 140, paddingTop: 30}}>
				{items.map((it, i) => {
					const st = Math.max(0, stepFrame(marks, (it.at ?? 0) + off, sb)) + (it.at === undefined ? i * 16 : 6);
					const a = ease(frame, st, 18);
					const c = col(it.c);
					return (
						<div key={i} style={{textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 40}px)`, maxWidth: items.length === 1 ? 1400 : 760}}>
							<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: big, lineHeight: 1, color: c, textShadow: `0 0 60px ${c}55`, fontVariantNumeric: 'tabular-nums'}}>
								{it.pre ? <span style={{fontSize: big * 0.4, verticalAlign: 'middle', marginRight: 10}}>{it.pre}</span> : null}
								<CountUp v={it.v} start={st} len={v.solemn ? 60 : 40} />
							</div>
							<div style={{marginTop: 18, height: 4, background: c, width: `${a * 100}%`, marginLeft: 'auto', marginRight: 'auto', opacity: 0.8}} />
							<div style={{marginTop: 22, fontFamily: fonts.sans, fontWeight: 700, fontSize: 44, color: K.text, lineHeight: 1.2}}>{it.label}</div>
						</div>
					);
				})}
			</AbsoluteFill>
			{v.sub ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 600, fontSize: 34, color: K.dim, opacity: ease(frame, 40, 18)}}>{v.sub}</div>
			) : null}
			<Source text={v.source} />
		</AbsoluteFill>
	);
};

// ───────── Thanh so sánh hai phía / nhiều nguồn
export const VersusScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const rows: any[] = v.rows;
	const mode = v.mode ?? 'sides';
	const max = Math.max(...rows.flatMap((r) => [r.vn ?? 0, r.us ?? 0]), 1);
	const BW = 1150;
	const rowH = mode === 'sides' ? 250 : 190;
	const top = (H - rows.length * rowH) / 2 + 40;
	const Bar: React.FC<{val: number; c: string; st: number; y: number; pre?: string; note?: string}> = ({val, c, st, y, pre, note}) => {
		const g = interpolate(frame, [st, st + 45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
		const w = Math.max(8, (val / max) * BW * g);
		const tilt = v.tilt ? Math.sin(frame / 25) * 0.6 : 0;
		return (
			<div style={{position: 'absolute', left: 520, top: y, opacity: ease(frame, st, 10), transform: `rotate(${tilt}deg)`, transformOrigin: 'left center'}}>
				<div style={{width: w, height: 66, background: `linear-gradient(90deg, ${c}cc, ${c})`, borderRadius: 6, boxShadow: `0 0 30px ${c}44`}} />
				<div style={{position: 'absolute', left: w + 22, top: -8, whiteSpace: 'nowrap', fontFamily: fonts.sans, fontWeight: 900, fontSize: 72, color: c, lineHeight: 1}}>
					{pre}
					{fmt(val * g)}
					{note ? <span style={{marginLeft: 18, fontSize: 26, fontWeight: 600, color: K.dim}}>{note}</span> : null}
				</div>
			</div>
		);
	};
	return (
		<AbsoluteFill>
			<Backdrop glow={v.solemn ? '#1d1f24' : '#262a31'} />
			<Head kicker={v.title} />
			{mode === 'sides' ? (
				<div style={{position: 'absolute', right: 90, top: 70, display: 'flex', gap: 30, fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, opacity: ease(frame, 4, 14)}}>
					<span style={{color: K.vn}}>■ Theo phía Việt Nam</span>
					<span style={{color: K.us}}>■ Theo phía Mỹ</span>
				</div>
			) : null}
			{rows.map((r, i) => {
				const y = top + i * rowH;
				const rs = Math.max(0, stepFrame(marks, v.steps ? v.steps[i] : 0, sb)) + i * 14;
				const vnSt = v.sideSteps ? Math.max(0, stepFrame(marks, v.sideSteps.vn, sb)) + i * 14 : rs;
				const usSt = v.sideSteps ? Math.max(0, stepFrame(marks, v.sideSteps.us, sb)) + i * 14 : rs + (mode === 'sides' ? 20 : 0);
				return (
					<React.Fragment key={i}>
						<div style={{position: 'absolute', left: 80, top: y + (mode === 'sides' ? 50 : 6), width: 410, fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: K.text,
							lineHeight: 1.2, opacity: ease(frame, rs, 14)}}>
							{r.label}
							{r.note ? <div style={{fontSize: 26, color: K.vnSoft, marginTop: 6, fontWeight: 600}}>{r.note}</div> : null}
						</div>
						{mode === 'sides' ? (
							<>
								<Bar val={r.vn} c={K.vn} st={vnSt} y={y} />
								<Bar val={r.us} c={K.us} st={usSt} y={y + 100} note={r.usNote} />
							</>
						) : mode === 'scale' ? (
							<Bar val={r.us} c={K.us} st={rs} y={y} pre={r.pre} />
						) : (
							<Bar val={r.vn} c={r.c ? col(r.c) : K.vn} st={rs} y={y} pre={r.pre} />
						)}
					</React.Fragment>
				);
			})}
			{v.sub ? <div style={{position: 'absolute', left: 80, top: 150, fontFamily: fonts.sans, fontWeight: 600, fontSize: 30, color: K.dim, opacity: ease(frame, 20, 16)}}>{v.sub}</div> : null}
			<Source text={v.source} />
		</AbsoluteFill>
	);
};

// ───────── Dải 12 đêm
const NIGHTS = ['18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29'];
const LAST_BY_SHOW: Record<number, string> = {1: '18', 2: '19', 3: '20', 4: '20', 5: '21', 6: '26', 7: '29'};
export const NightsScene: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const last = NIGHTS.indexOf(LAST_BY_SHOW[v.show]);
	const hl: string[] = v.highlight ?? [];
	const cw = 136;
	const x0 = (W - cw * 12) / 2;
	const axisY = 640;
	let total = 0;
	NIGHTS.forEach((n, i) => {
		if (i <= last && v.us[n] !== undefined) total += v.us[n];
	});
	const plan = ease(frame, 20, 30);
	const ext = ease(frame, 70, 50);
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="12 NGÀY ĐÊM · 18–29/12/1972" title={v.title} />
			<div style={{position: 'absolute', right: 90, top: 70, textAlign: 'right', fontFamily: fonts.sans}}>
				<span style={{fontWeight: 700, fontSize: 26, color: K.us}}>■ Phía Mỹ ghi</span>
				<span style={{marginLeft: 24, fontWeight: 700, fontSize: 26, color: K.vn, opacity: Object.keys(v.vn).length ? 1 : 0.35}}>■ Phía Việt Nam ghi</span>
				<div style={{marginTop: 6, fontWeight: 600, fontSize: 26, color: K.dim}}>
					Cộng dồn phía Mỹ: <span style={{fontWeight: 900, fontSize: 44, color: K.usSoft}}>{total}</span> B-52
				</div>
			</div>
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<line x1={x0} x2={x0 + cw * 12} y1={axisY} y2={axisY} stroke={K.faint} strokeWidth={3} />
				{NIGHTS.map((n, i) => {
					const cx = x0 + cw * i + cw / 2;
					const shown = i <= last;
					const isH = hl.includes(n);
					const st = isH ? 14 : 0;
					const a = shown ? (isH ? ease(frame, st, 16) : 1) : 0.25;
					const rest = n === '25';
					const us = v.us[n];
					const vn = v.vn[n];
					return (
						<g key={n}>
							{isH ? <rect x={cx - cw / 2 + 6} y={200} width={cw - 12} height={axisY + 150 - 200} rx={10} fill="rgba(232,199,122,0.08)" stroke={K.gold} strokeWidth={2} opacity={ease(frame, 6, 14)} /> : null}
							<text x={cx} y={axisY + 52} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={40} fill={isH ? K.gold : shown ? K.text : K.faint}>{n}</text>
							<text x={cx} y={axisY + 84} textAnchor="middle" fontFamily={fonts.sans} fontWeight={500} fontSize={20} fill={K.dim}>{rest ? 'nghỉ' : 'tháng 12'}</text>
							{rest ? <text x={cx} y={axisY - 40} textAnchor="middle" fontFamily={fonts.sans} fontSize={22} fill={K.faint}>Giáng sinh</text> : null}
							{shown && !rest && us !== undefined
								? Array.from({length: us}, (_, j) => {
										const aa = isH ? ease(frame, st + 10 + j * 7, 10) : 1;
										return <B52 key={j} x={cx - 26} y={axisY - 40 - j * 58} size={50} color={K.us} opacity={aa} />;
									})
								: null}
							{shown && !rest && us === 0 ? <text x={cx - 26} y={axisY - 26} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={34} fill={K.us} opacity={a}>0</text> : null}
							{shown && vn !== undefined
								? Array.from({length: vn}, (_, j) => {
										const aa = isH ? ease(frame, st + 30 + j * 7, 10) : 1;
										return <B52 key={`v${j}`} x={cx + 30} y={axisY - 40 - j * 58} size={50} color={K.vn} opacity={aa} />;
									})
								: null}
							{shown && vn === 0 ? <text x={cx + 30} y={axisY - 26} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={34} fill={K.vn}>0</text> : null}
							{shown && !rest && us !== undefined ? (
								<text x={cx - 26} y={axisY - 75 - Math.max(us, 1) * 58 + 40} textAnchor="middle" fontFamily={fonts.sans} fontWeight={900} fontSize={30} fill={K.usSoft} opacity={a}>{us || ''}</text>
							) : null}
							{shown && vn ? (
								<text x={cx + 30} y={axisY - 75 - vn * 58 + 40} textAnchor="middle" fontFamily={fonts.sans} fontWeight={900} fontSize={30} fill={K.vnSoft} opacity={isH ? ease(frame, st + 30 + vn * 7, 10) : 1}>{vn}</text>
							) : null}
						</g>
					);
				})}
				{v.plan3 ? (
					<g>
						<path d={`M${x0 + 8},${axisY + 110} L${x0 + 8},${axisY + 130} L${x0 + 8 + (cw * 3 - 16) * plan},${axisY + 130}`} fill="none" stroke={K.gold} strokeWidth={4} />
						<text x={x0 + cw * 1.5} y={axisY + 175} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={30} fill={K.gold} opacity={plan}>Kế hoạch ban đầu: 3 đêm</text>
						<line x1={x0 + cw * 3} x2={x0 + cw * 3 + (cw * 9 - 30) * ext} y1={axisY + 130} y2={axisY + 130} stroke={K.vn} strokeWidth={4} strokeDasharray="14 8" />
						<polygon points={`${x0 + cw * 3 + (cw * 9 - 30) * ext + 16},${axisY + 130} ${x0 + cw * 3 + (cw * 9 - 30) * ext},${axisY + 120} ${x0 + cw * 3 + (cw * 9 - 30) * ext},${axisY + 140}`} fill={K.vn} opacity={ext} />
						<text x={x0 + cw * 7.5} y={axisY + 175} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={30} fill={K.vnSoft} opacity={ext}>Sau đêm 20/12: Nixon ra lệnh kéo dài</text>
					</g>
				) : null}
			</svg>
			{v.note ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 600, fontSize: 30, color: K.gold, opacity: ease(frame, 40, 16)}}>{v.note}</div>
			) : null}
			<Source text={v.source} delay={30} />
		</AbsoluteFill>
	);
};

// ───────── Dòng thời gian
const day = (s: string) => Date.parse(s + 'T00:00:00Z') / 86400000;
const viDate = (s: string) => {
	const [y, m, d] = s.split('-').map(Number);
	return `${d}/${m}/${y}`;
};
export const TimelineScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const step = useStep(marks, sb);
	const [r0, r1] = v.range.map(day);
	const x0 = 160;
	const x1 = W - 160;
	const y = 560;
	const X = (s: string) => x0 + ((day(s) - r0) / (r1 - r0)) * (x1 - x0);
	const draw = ease(frame, 0, v.fast ? 20 : 34);
	// nhãn tháng
	const months: string[] = [];
	const d0 = new Date(v.range[0] + 'T00:00:00Z');
	for (let d = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 1)); day(d.toISOString().slice(0, 10)) < r1; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
		months.push(d.toISOString().slice(0, 10));
	}
	const span = r1 - r0 > 500;
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="DÒNG THỜI GIAN" title={v.title} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<line x1={x0} x2={x0 + (x1 - x0) * draw} y1={y} y2={y} stroke={K.gold} strokeWidth={5} strokeLinecap="round" />
				{months.map((m) => {
					const [yy, mm] = m.split('-').map(Number);
					if (span && mm !== 1) return null;
					return (
						<g key={m} opacity={draw}>
							<line x1={X(m)} x2={X(m)} y1={y - 12} y2={y + 12} stroke={K.faint} strokeWidth={3} />
							<text x={X(m)} y={y + 48} textAnchor="middle" fontFamily={fonts.sans} fontSize={24} fill={K.dim}>{span ? yy : `${mm}/${yy}`}</text>
						</g>
					);
				})}
				{v.countdown ? (() => {
					const a = X(v.countdown[0]);
					const b = X(v.countdown[1]);
					const g = ease(frame, Math.max(0, stepFrame(marks, 1, sb)), 50);
					const days = Math.round((day(v.countdown[1]) - day(v.countdown[0])) * g);
					return (
						<g>
							<rect x={a} y={y - 18} width={(b - a) * g} height={36} fill="rgba(214,64,52,0.35)" />
							<text x={(a + b) / 2} y={y - 150} textAnchor="middle" fontFamily={fonts.sans} fontWeight={900} fontSize={96} fill={K.text} opacity={g}>{days} ngày</text>
						</g>
					);
				})() : null}
				{v.events.map((e: any, i: number) => {
					const x = X(e.d);
					const on = step >= e.at;
					const st = Math.max(0, stepFrame(marks, e.at, sb)) + 8;
					const a = on ? ease(frame, v.fast ? i * 14 : st, 16) : 0;
					const up = i % 2 === 0;
					const c = col(e.c);
					const lines = (e.t as string).split('\n');
					return (
						<g key={i}>
							<circle cx={x} cy={y} r={on ? 14 + 3 * a : 8} fill={on ? c : K.bg1} stroke={on ? '#fff' : K.faint} strokeWidth={3} opacity={on ? 1 : 0.7 * draw} />
							<g opacity={a} transform={`translate(0, ${(1 - a) * (up ? 20 : -20)})`}>
								<line x1={x} x2={x} y1={up ? y - 20 : y + 20} y2={up ? y - 96 : y + 96} stroke={c} strokeWidth={2} />
								<text x={x} y={up ? y - 196 : y + 136} textAnchor="middle" fontFamily={fonts.sans} fontWeight={900} fontSize={38} fill={c}>{viDate(e.d)}</text>
								{lines.map((l, j) => (
									<text key={j} x={x} y={(up ? y - 154 : y + 176) + j * 34} textAnchor="middle" fontFamily={fonts.sans} fontWeight={600} fontSize={28} fill={K.text}>{l}</text>
								))}
							</g>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ───────── Văn bản hiệp định
const Doc: React.FC<{x: number; y: number; w: number; h: number; head: string; date: string; a: number; lines?: number; children?: React.ReactNode; tone?: string}> = ({x, y, w, h, head, date, a, lines = 9, children, tone}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: a, transform: `translateY(${(1 - a) * 40}px) rotate(${(1 - a) * -2}deg)`,
		background: tone ?? 'linear-gradient(180deg, #efe4cb, #dccba5)', borderRadius: 6, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', padding: '40px 46px', boxSizing: 'border-box'}}>
		<div style={{fontFamily: fonts.serif, fontWeight: 700, fontSize: 40, color: '#2a1b0e'}}>{head}</div>
		<div style={{fontFamily: fonts.sans, fontWeight: 700, fontSize: 26, color: '#8b3a2a', marginTop: 4}}>{date}</div>
		<div style={{height: 2, background: '#8b6a3a', margin: '18px 0 22px', opacity: 0.6}} />
		{children ??
			Array.from({length: lines}, (_, i) => <div key={i} style={{height: 12, borderRadius: 6, background: '#8b6a3a', opacity: 0.28, marginBottom: 20, width: `${70 + rand(i + w) * 28}%`}} />)}
	</div>
);
const Mark: React.FC<{s: string; a: number}> = ({s, a}) => {
	const c = s === 'ok' ? K.ok : s === 'no' ? K.vn : s === 'new' ? K.us : 'transparent';
	const ch = s === 'ok' ? '✓' : s === 'no' ? '✗' : s === 'new' ? '+' : '';
	return (
		<span style={{display: 'inline-flex', width: 52, height: 52, borderRadius: 26, background: ch ? c : 'transparent', color: '#fff', alignItems: 'center', justifyContent: 'center',
			fontFamily: fonts.sans, fontWeight: 900, fontSize: 34, transform: `scale(${a})`, flexShrink: 0}}>
			{ch}
		</span>
	);
};
export const TreatyScene: React.FC<SceneProps> = ({v, marks, duration}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const step = useStep(marks, sb);
	if (v.mode === 'hook' || v.mode === 'signed') {
		const cols: any[] = v.cols;
		const eq = ease(frame, 40, 20);
		return (
			<AbsoluteFill>
				<Backdrop />
				<Head kicker={v.title} />
				{cols.map((c, i) => (
					<Doc key={i} x={cols.length === 1 ? 660 : 260 + i * 820} y={220} w={600} h={720} head={c.h} date={c.d} a={ease(frame, i * 18, 22)} />
				))}
				{cols.length === 2 ? (
					<div style={{position: 'absolute', left: 860, top: 470, width: 200, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 150, color: K.gold, opacity: eq,
						transform: `scale(${0.6 + 0.4 * eq})`}}>
						≈
					</div>
				) : (
					<svg width={W} height={H} style={{position: 'absolute'}}>
						<path d="M760,840 C800,800 840,870 880,820 S960,860 1000,810 S1080,850 1140,820" fill="none" stroke="#1b2a5a" strokeWidth={5}
							strokeDasharray="600" strokeDashoffset={600 * (1 - ease(frame, 20, 50))} />
					</svg>
				)}
				<Source text={v.source} />
			</AbsoluteFill>
		);
	}
	if (v.mode === 'compare') {
		const rows: any[] = v.rows;
		const colX = [880, 1180, 1480];
		const hdr = ['10/1972\nDự thảo', '11/1972\nMỹ đòi thêm', '1/1973\nVăn bản ký'];
		return (
			<AbsoluteFill>
				<Backdrop />
				<Head kicker="SO VỚI BẢN THÁNG 10" title={v.title} />
				{hdr.map((h, i) => (
					<div key={i} style={{position: 'absolute', left: colX[i] - 130, top: 230, width: 260, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 800, fontSize: 28,
						color: i === 1 ? K.us : i === 2 ? K.gold : K.text, whiteSpace: 'pre-line', opacity: ease(frame, i * 8, 14)}}>
						{h}
					</div>
				))}
				{rows.map((r, i) => {
					const st = Math.max(0, stepFrame(marks, r.at ?? 0, sb)) + (r.at ? 0 : i * 10);
					const a = step >= (r.at ?? 0) ? ease(frame, st, 16) : 0;
					const y = 350 + i * 190;
					const hl = (r.at ?? 0) === step && step > 0;
					return (
						<div key={i} style={{position: 'absolute', left: 80, top: y, width: W - 160, height: 160, opacity: a, borderRadius: 12,
							background: hl ? 'rgba(232,199,122,0.10)' : 'rgba(255,255,255,0.03)', border: `2px solid ${hl ? K.gold : 'rgba(255,255,255,0.08)'}`}}>
							<div style={{position: 'absolute', left: 30, top: 24, width: 620, fontFamily: fonts.sans, fontWeight: 700, fontSize: 34, color: K.text, lineHeight: 1.2}}>{r.t}</div>
							{r.j ? <div style={{position: 'absolute', left: 30, top: 106, width: 700, fontFamily: fonts.sans, fontWeight: 600, fontSize: 24, color: K.gold, opacity: ease(frame, st + 30, 14)}}>{r.j}</div> : null}
							{['oct', 'nov', 'jan'].map((k, j) => (
								<div key={k} style={{position: 'absolute', left: colX[j] - 80 - 26, top: 52}}>
									<Mark s={r[k]} a={ease(frame, st + 10 + j * 12, 12)} />
								</div>
							))}
						</div>
					);
				})}
				<Source text={v.source} />
			</AbsoluteFill>
		);
	}
	// draft / demands
	const items: any[] = v.items;
	const per = Math.max(20, (duration - 40) / (items.length + 1));
	const stamp = v.stamp && step >= v.stamp.at ? ease(frame, Math.max(0, stepFrame(marks, v.stamp.at, sb)) + 10, 10) : 0;
	return (
		<AbsoluteFill>
			<Backdrop />
			<Doc x={360} y={150} w={1200} h={780} head={v.mode === 'draft' ? 'Dự thảo hiệp định' : 'Yêu cầu sửa của Mỹ'} date={v.title} a={ease(frame, 0, 20)}>
				{items.map((it, i) => {
					const a = ease(frame, 20 + i * (v.mode === 'draft' ? per * 0.8 : 30), 14);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 30, opacity: a, transform: `translateX(${(1 - a) * -20}px)`}}>
							<Mark s={it.s} a={a} />
							<div style={{fontFamily: v.mode === 'draft' ? fonts.serif : fonts.sans, fontWeight: 700, fontSize: 44, color: it.s === 'new' ? '#1b3a6a' : '#2a1b0e'}}>{it.t}</div>
						</div>
					);
				})}
			</Doc>
			{v.stamp ? (
				<div style={{position: 'absolute', left: 760, top: 610, opacity: stamp, transform: `rotate(-9deg) scale(${2.2 - 1.2 * stamp})`, border: `8px solid ${K.vn}`, borderRadius: 14,
					padding: '16px 40px', textAlign: 'center', fontFamily: fonts.sans, color: K.vn, background: 'rgba(239,228,203,0.6)'}}>
					<div style={{fontWeight: 900, fontSize: 64, letterSpacing: 4}}>{v.stamp.t}</div>
					<div style={{fontWeight: 700, fontSize: 28}}>{v.stamp.sub}</div>
				</div>
			) : null}
			<Source text={v.source} />
		</AbsoluteFill>
	);
};

// ───────── Trích dẫn
export const QuoteScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const words = (v.text as string).split(/(\s+)/);
	const revealEnd = Math.min(duration * 0.6, 20 + words.length * 2.6);
	const shown = interpolate(frame, [6, revealEnd], [0, words.length], clamp);
	const size = v.text.length > 70 ? 62 : 80;
	return (
		<AbsoluteFill>
			<Backdrop glow="#2b2620" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + frame / 4000})`}}>
				<div style={{width: 1500, position: 'relative'}}>
					<div style={{position: 'absolute', left: -40, top: -120, fontFamily: fonts.serif, fontSize: 260, color: K.vn, opacity: 0.55, lineHeight: 1}}>“</div>
					<div style={{fontFamily: fonts.serif, fontWeight: 700, fontSize: size, color: K.text, lineHeight: 1.3}}>
						{words.map((w, i) => (
							<span key={i} style={{opacity: interpolate(shown - i, [0, 1], [0.1, 1], clamp)}}>{w}</span>
						))}
					</div>
					<div style={{marginTop: 46, height: 3, width: 200 * ease(frame, 14, 20), background: K.gold}} />
					<div style={{marginTop: 22, fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: K.gold, opacity: ease(frame, 18, 16)}}>{v.who}</div>
					<div style={{marginTop: 6, fontFamily: fonts.sans, fontSize: 26, color: K.dim, opacity: ease(frame, 24, 16)}}>{v.src}</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ───────── Đồng hồ
export const ClockScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const cx = W / 2;
	const cy = 560;
	const R = 250;
	const a = ease(frame, 0, 18);
	let center: React.ReactNode = null;
	let arc = 0;
	if (v.mode === 'time') {
		const [hh, mm] = (v.time as string).split(':').map(Number);
		const g = interpolate(frame, [0, Math.min(70, duration * 0.6)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
		const tot = ((hh % 12) * 60 + mm) * g + 17 * 60 * (1 - g);
		const ha = ((tot / 720) * 360 * Math.PI) / 180;
		const ma = (((tot % 60) / 60) * 360 * Math.PI) / 180;
		center = (
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<circle cx={cx} cy={cy} r={R} fill="rgba(8,9,12,0.8)" stroke={K.gold} strokeWidth={6} />
				{Array.from({length: 12}, (_, i) => {
					const an = (i / 12) * Math.PI * 2;
					return <line key={i} x1={cx + Math.sin(an) * (R - 30)} y1={cy - Math.cos(an) * (R - 30)} x2={cx + Math.sin(an) * (R - 8)} y2={cy - Math.cos(an) * (R - 8)} stroke={K.gold} strokeWidth={5} />;
				})}
				<line x1={cx} y1={cy} x2={cx + Math.sin(ha) * 130} y2={cy - Math.cos(ha) * 130} stroke={K.text} strokeWidth={12} strokeLinecap="round" />
				<line x1={cx} y1={cy} x2={cx + Math.sin(ma) * 200} y2={cy - Math.cos(ma) * 200} stroke={K.vn} strokeWidth={7} strokeLinecap="round" />
				<circle cx={cx} cy={cy} r={12} fill={K.gold} />
			</svg>
		);
		arc = -1;
	} else {
		const g = interpolate(frame, [10, duration - 10], [0, 1], clamp);
		arc = v.mode === 'countdown' ? 1 - g : 1 - g;
		const secs = v.hours * 3600 * (1 - g);
		const hh = Math.floor(secs / 3600);
		const mm = Math.floor((secs % 3600) / 60);
		const ss = Math.floor(secs % 60);
		const ang = arc * Math.PI * 2;
		const ex = cx + Math.sin(ang) * R;
		const ey = cy - Math.cos(ang) * R;
		center = (
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<circle cx={cx} cy={cy} r={R} fill="rgba(8,9,12,0.7)" stroke={K.faint} strokeWidth={16} />
				<path d={arc >= 0.999 ? `M${cx},${cy - R} A${R},${R} 0 1 1 ${cx - 0.1},${cy - R}` : `M${cx},${cy - R} A${R},${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${ex},${ey}`} fill="none"
					stroke={v.mode === 'pause' ? K.gold : K.vn} strokeWidth={16} strokeLinecap="round" />
				<text x={cx} y={cy + 10} textAnchor="middle" fontFamily={fonts.sans} fontWeight={900} fontSize={v.mode === 'pause' ? 150 : 104} fill={K.text}
					style={{fontVariantNumeric: 'tabular-nums'}}>
					{v.mode === 'pause' ? `${v.hours}` : `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`}
				</text>
				<text x={cx} y={cy + 80} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={40} fill={K.gold}>GIỜ</text>
			</svg>
		);
	}
	return (
		<AbsoluteFill>
			<Backdrop glow={v.mode === 'countdown' ? '#2e1e1e' : '#262a31'} />
			<div style={{opacity: a}}>{center}</div>
			{v.mode === 'time' ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 80, color: K.text, opacity: ease(frame, 50, 16)}}>{v.time}</div>
			) : null}
			<Head kicker={v.title} />
			<div style={{position: 'absolute', left: 80, top: 130, fontFamily: fonts.sans, fontWeight: 600, fontSize: 32, color: K.text, opacity: ease(frame, 10, 16), maxWidth: 1200}}>{v.sub}</div>
		</AbsoluteFill>
	);
};

// ───────── 207 chiếc B-52
export const FleetScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const total = v.total as number;
	const [a, b] = v.split as [number, number];
	const s1 = Math.max(0, stepFrame(marks, 1, sb));
	const s2 = Math.max(0, stepFrame(marks, 2, sb));
	const sp = interpolate(frame, [s1, s1 + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const cols = 23;
	const cell = 58;
	const gx = (W - cols * cell) / 2 + cell / 2;
	const gy = 330;
	const colsA = 17;
	const colsB = 6;
	const n = Math.round(interpolate(frame, [4, 50], [0, total], clamp));
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="LỰC LƯỢNG B-52 Ở ĐÔNG NAM Á, 12/1972" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 120, color: K.usSoft, lineHeight: 1,
				opacity: 1 - sp}}>
				{n} <span style={{fontSize: 48, color: K.text}}>B-52 sẵn sàng</span>
			</div>
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{Array.from({length: total}, (_, i) => {
					const x1 = gx + (i % cols) * cell;
					const y1 = gy + Math.floor(i / cols) * cell;
					const inA = i < a;
					const j = inA ? i : i - a;
					const cc = inA ? colsA : colsB;
					const x2 = (inA ? 120 : 1320) + (j % cc) * cell + cell / 2;
					const y2 = 330 + Math.floor(j / cc) * cell;
					const x = x1 + (x2 - x1) * sp;
					const y = y1 + (y2 - y1) * sp;
					const ap = interpolate(frame, [4 + i * 0.22, 10 + i * 0.22], [0, 1], clamp);
					return <B52 key={i} x={x} y={y} size={46} color={sp > 0.5 && !inA ? K.gold : K.us} opacity={ap} />;
				})}
			</svg>
			{[0, 1].map((k) => (
				<div key={k} style={{position: 'absolute', left: k === 0 ? 120 : 1320, top: 180, width: k === 0 ? colsA * cell : 460, opacity: sp, fontFamily: fonts.sans}}>
					<div style={{fontWeight: 900, fontSize: 100, lineHeight: 1, color: k === 0 ? K.usSoft : K.gold}}>{k === 0 ? a : b}</div>
					<div style={{fontWeight: 700, fontSize: 34, color: K.text}}>{v.labels[k]}</div>
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 700, fontSize: 38, color: K.gold, opacity: ease(frame, s2, 18)}}>{v.note}</div>
			<div style={{position: 'absolute', right: 90, top: 80, fontFamily: fonts.sans, fontSize: 22, color: K.dim}}>Nguồn: {v.source}</div>
		</AbsoluteFill>
	);
};

// ───────── B-52 lớn
export const B52Scene: React.FC<SceneProps> = ({v, duration, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const s1 = v.quick ? 20 : Math.max(0, stepFrame(marks, 1, sb));
	const rot = -90 + Math.sin(frame / 60) * 3;
	const x = interpolate(frame, [0, duration], [W / 2 - 80, W / 2 + 80]);
	const crew = v.mode === 'crew';
	const dmg = v.mode === 'damaged';
	return (
		<AbsoluteFill>
			<Backdrop glow={dmg ? '#2b1e1c' : '#232a33'} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{/* vệt khói động cơ */}
				{[-1, 1].map((s) =>
					[0.3, 0.6].map((k) => (
						<line key={`${s}${k}`} x1={x - 330} y1={460 + s * k * 260} x2={x - 330 - 900} y2={460 + s * k * 260} stroke="#fff" strokeOpacity={0.06} strokeWidth={14} />
					)),
				)}
				<B52 x={crew ? x - 260 : x} y={460} size={crew ? 560 : 700} angle={rot + 180} color={dmg ? '#8f99a6' : '#b8c6d6'} />
				{dmg
					? Array.from({length: 18}, (_, i) => {
							const u = ((frame + i * 9) % 90) / 90;
							return <circle key={i} cx={x + 40 - u * 520} cy={420 + (rand(i) - 0.5) * 60 - u * 30} r={14 + u * 50} fill="#3a3530" opacity={(1 - u) * 0.6} />;
						})
					: null}
				{crew
					? Array.from({length: 6}, (_, i) => {
							const a = ease(frame, s1 + i * 6, 12);
							const cx = 1220 + (i % 3) * 170;
							const cy = 360 + Math.floor(i / 3) * 210;
							return (
								<g key={i} opacity={a} transform={`translate(${cx},${cy}) scale(${0.7 + 0.3 * a})`}>
									<circle cx={0} cy={-40} r={34} fill={K.gold} />
									<path d="M-56,60 Q-56,0 0,0 Q56,0 56,60 Z" fill={K.gold} />
								</g>
							);
						})
					: null}
			</svg>
			<Head kicker={dmg ? 'HƯ HẠI' : 'B-52'} title={v.title} sub={v.sub} />
			{crew ? (
				<div style={{position: 'absolute', left: 1150, top: 820, width: 620, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 800, fontSize: 40, color: K.gold, opacity: ease(frame, s1 + 30, 16)}}>
					Tổ bay 6 người
				</div>
			) : null}
			<Source text={v.source} />
		</AbsoluteFill>
	);
};

// ───────── SAM-2
export const SamScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const lift = interpolate(frame, [30, duration], [0, 160], clamp);
	return (
		<AbsoluteFill>
			<Backdrop glow="#2b2222" />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<g transform={`translate(1240, ${780 - lift}) rotate(-50)`}>
					<rect x={-22} y={-360} width={44} height={520} rx={20} fill="#c9c4b8" />
					<polygon points="-22,-360 0,-440 22,-360" fill="#c9c4b8" />
					<polygon points="-22,60 -90,170 -22,150" fill="#a8a294" />
					<polygon points="22,60 90,170 22,150" fill="#a8a294" />
					<rect x={-34} y={150} width={68} height={160} rx={10} fill="#8f8a7e" />
					<polygon points="-30,310 -110,430 -30,400" fill="#8f8a7e" />
					<polygon points="30,310 110,430 30,400" fill="#8f8a7e" />
					<polygon points="-22,-250 -60,-200 -22,-200" fill="#a8a294" />
					<polygon points="22,-250 60,-200 22,-200" fill="#a8a294" />
					{lift > 0 ? <ellipse cx={0} cy={360 + 80} rx={30 + 10 * Math.sin(frame)} ry={120} fill="#ffb26b" opacity={0.85} /> : null}
				</g>
				<polygon points="900,980 1500,980 1420,880 980,880" fill="#3a3a33" />
			</svg>
			<div style={{position: 'absolute', left: 120, top: 330, width: 760}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: K.bg0, background: K.vn, display: 'inline-block', padding: '6px 14px', borderRadius: 4,
					opacity: ease(frame, 0, 14)}}>
					VŨ KHÍ CHỦ LỰC
				</div>
				<div style={{marginTop: 18, fontFamily: fonts.sans, fontWeight: 900, fontSize: 84, color: K.text, opacity: ease(frame, 6, 16)}}>{v.title}</div>
				<div style={{marginTop: 18, fontFamily: fonts.sans, fontWeight: 600, fontSize: 38, color: K.gold, opacity: ease(frame, 18, 16)}}>{v.sub}</div>
			</div>
		</AbsoluteFill>
	);
};

// ───────── "Sách đỏ"
export const RedbookScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const a = ease(frame, 0, 24);
	const s = v.stamp;
	const sa = ease(frame, Math.max(0, stepFrame(marks, s.at, sb)) + 12, 10);
	return (
		<AbsoluteFill>
			<Backdrop glow="#2b2420" />
			<div style={{position: 'absolute', left: 300, top: 180, width: 520, height: 700, borderRadius: '8px 18px 18px 8px', opacity: a,
				transform: `perspective(1600px) rotateY(${-18 + 6 * a}deg) translateY(${(1 - a) * 40}px)`,
				background: 'linear-gradient(135deg, #a3261d, #6e140e)', boxShadow: '30px 40px 80px rgba(0,0,0,0.65), inset 18px 0 0 rgba(0,0,0,0.25)'}}>
				<div style={{position: 'absolute', inset: 40, border: `3px solid ${K.gold}`, borderRadius: 6}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: fonts.serif, fontWeight: 700, fontSize: 84, color: K.gold}}>SÁCH ĐỎ</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 600, fontSize: 28, color: '#f5d9a8'}}>Cách đánh B-52</div>
			</div>
			<div style={{position: 'absolute', left: 940, top: 300, width: 860}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 72, color: K.text, opacity: ease(frame, 10, 16)}}>{v.title}</div>
				<div style={{marginTop: 14, fontFamily: fonts.sans, fontWeight: 600, fontSize: 34, color: K.dim, opacity: ease(frame, 18, 16)}}>{v.sub}</div>
			</div>
			<div style={{position: 'absolute', left: 980, top: 560, opacity: sa, transform: `rotate(-7deg) scale(${2 - sa})`, border: `7px solid ${K.vn}`, borderRadius: 12, padding: '14px 36px',
				fontFamily: fonts.sans, color: K.vn, textAlign: 'center'}}>
				<div style={{fontWeight: 900, fontSize: 70, letterSpacing: 6}}>{s.t}</div>
				<div style={{fontWeight: 800, fontSize: 40}}>{s.d}</div>
			</div>
			<div style={{position: 'absolute', left: 940, top: 820, fontFamily: fonts.sans, fontWeight: 600, fontSize: 32, color: K.text, opacity: ease(frame, Math.max(0, stepFrame(marks, s.at, sb)) + 30, 16)}}>{s.who}</div>
		</AbsoluteFill>
	);
};

// ───────── Hai lời kể
export const SplitScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const step = useStep(marks, sb);
	const Side: React.FC<{d: any; x: number; idx: number}> = ({d, x, idx}) => {
		const atS = d.at ?? 0;
		const st = Math.max(0, stepFrame(marks, atS, sb)) + (d.at === undefined ? idx * 24 : 6);
		const a = step >= atS ? ease(frame, st, 18) : 0;
		const c = col(d.c);
		const lines = (d.t as string).split('\n');
		return (
			<div style={{position: 'absolute', left: x, top: 250, width: 800, minHeight: 520, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, borderRadius: 16, padding: '40px 46px',
				boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', borderTop: `8px solid ${c}`, boxShadow: '0 30px 60px rgba(0,0,0,0.4)'}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 40, color: c}}>{d.h}</div>
				{lines.map((l, j) => {
					const la = d.lines ? (step >= atS + j ? ease(frame, Math.max(0, stepFrame(marks, atS + j, sb)) + 6, 16) : 0) : 1;
					return (
						<div key={j} style={{marginTop: 30, fontFamily: fonts.sans, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: K.text, opacity: la}}>
							{l}
						</div>
					);
				})}
			</div>
		);
	};
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker={v.badge ?? 'HAI GÓC NHÌN'} title={v.title} color={v.badge === 'TRANH LUẬN' ? '#cd7828' : undefined} />
			<Side d={v.left} x={120} idx={0} />
			<Side d={v.right} x={1000} idx={1} />
		</AbsoluteFill>
	);
};

export const BigQScene: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 2, fps, config: {damping: 12, mass: 0.8}});
	return (
		<AbsoluteFill>
			<Backdrop glow="#2a2023" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
				{v.big ? <div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 340, color: K.vn, lineHeight: 1, transform: `scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s)}}>{v.big}</div> : null}
				<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: v.big ? 72 : 88, color: K.text, textAlign: 'center', maxWidth: 1500, opacity: ease(frame, 10, 16), lineHeight: 1.2}}>{v.title}</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const IconSplitScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const sp = interpolate(frame, [50, 100], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const g: any[] = v.groups;
	const cell = 100;
	const x0 = (W - v.total * cell) / 2 + cell / 2;
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="THEO MARSHALL MICHEL" title={v.title} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{Array.from({length: v.total}, (_, i) => {
					const inA = i < g[0].n;
					const xA = x0 + i * cell;
					const yA = 420;
					const j = inA ? i : i - g[0].n;
					const x2 = inA ? 200 + j * 110 : 1360 + j * 100;
					const y2 = inA ? 640 : 520 + j * 20;
					const x = xA + (x2 - xA) * sp;
					const y = yA + (y2 - yA) * sp;
					const ang = inA ? 180 * sp : -90 * sp + 0 * (1 - sp);
					return <B52 key={i} x={x} y={y} size={80} angle={inA ? ang * 0.75 : -90 * sp} color={sp > 0.3 ? col(inA ? g[0].c : g[1].c) : K.us} opacity={ease(frame, i * 2, 10)} />;
				})}
			</svg>
			{g.map((gr, k) => (
				<div key={k} style={{position: 'absolute', left: k === 0 ? 150 : 1260, top: 760, width: k === 0 ? 1050 : 560, opacity: sp, fontFamily: fonts.sans}}>
					<div style={{fontWeight: 900, fontSize: 110, lineHeight: 1, color: col(gr.c)}}>{gr.n}</div>
					<div style={{fontWeight: 700, fontSize: 34, color: K.text}}>{gr.label}</div>
				</div>
			))}
			<Source text={v.source} delay={duration - 60} />
		</AbsoluteFill>
	);
};

export const LedgerScene: React.FC<SceneProps> = ({v, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const s1 = Math.max(0, stepFrame(marks, 1, sb));
	const s2 = Math.max(0, stepFrame(marks, 2, sb));
	const t = interpolate(frame, [s2, s2 + 150], [0, 1], clamp);
	const px = 1700 - t * 1400;
	const py = 470 - Math.sin(t * Math.PI) * 120;
	const hit = frame > s2 + 30;
	const cols = [
		{h: 'Kíp tên lửa dưới đất', c: K.vn, t: 'Tên lửa nổ sát mục tiêu', r: '→ có thể đã là “bắn rơi”'},
		{h: 'Phía Mỹ', c: K.us, t: 'Máy bay gắng bay về căn cứ', r: '→ chỉ là “hư hại”'},
	];
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker={v.badge} title="Hai bộ số đếm những thứ khác nhau" color="#3c6ebe" />
			{cols.map((c, i) => {
				const a = ease(frame, s1 + i * 16, 16);
				return (
					<div key={i} style={{position: 'absolute', left: i === 0 ? 120 : 1000, top: 640, width: 800, opacity: a, transform: `translateY(${(1 - a) * 30}px)`, fontFamily: fonts.sans,
						borderTop: `6px solid ${c.c}`, background: 'rgba(255,255,255,0.04)', padding: '26px 36px', boxSizing: 'border-box', borderRadius: 12}}>
						<div style={{fontWeight: 800, fontSize: 36, color: c.c}}>{c.h}</div>
						<div style={{marginTop: 12, fontWeight: 700, fontSize: 38, color: K.text}}>{c.t}</div>
						<div style={{marginTop: 8, fontWeight: 700, fontSize: 36, color: K.gold}}>{c.r}</div>
					</div>
				);
			})}
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{frame > s2 ? (
					<>
						<path d={`M1700,470 Q1000,230 300,470`} fill="none" stroke={K.usSoft} strokeWidth={3} strokeDasharray="12 10" opacity={0.5} />
						{hit ? <circle cx={1500} cy={420} r={40 + ((frame - s2 - 30) % 20)} fill="#ffcf8a" opacity={Math.max(0, 1 - (frame - s2 - 30) / 30)} /> : null}
						<B52 x={px} y={py} size={110} angle={-90} color={hit ? '#9aa6b4' : K.usSoft} />
						{hit
							? Array.from({length: 10}, (_, i) => (
									<circle key={i} cx={px + 60 + i * 26} cy={py - 10 + Math.sin(i + frame / 6) * 8} r={8 + i * 2} fill="#555" opacity={0.5 - i * 0.04} />
								))
							: null}
						<text x={300} y={560} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={28} fill={K.us}>Căn cứ</text>
					</>
				) : null}
			</svg>
		</AbsoluteFill>
	);
};

export const WordScene: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 2, fps, config: {damping: 200}, durationInFrames: 30});
	return (
		<AbsoluteFill>
			<Backdrop glow="#2a2023" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', transform: `scale(${1 + frame / 3000})`}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 150, lineHeight: 1.05, color: K.text, textAlign: 'center', whiteSpace: 'pre-line', opacity: s,
					letterSpacing: 2, transform: `translateY(${(1 - s) * 30}px)`, textShadow: `0 0 80px ${K.vn}66`}}>
					{v.big}
				</div>
				<div style={{width: 600 * ease(frame, 10, 24), height: 4, background: K.vn, margin: '40px 0'}} />
				<div style={{fontFamily: fonts.sans, fontWeight: 600, fontSize: 40, color: K.gold, opacity: ease(frame, 16, 16)}}>{v.small}</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const MemorialScene: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const fl = 1 + 0.08 * Math.sin(frame / 3) + 0.05 * Math.sin(frame / 1.7);
	return (
		<AbsoluteFill style={{background: '#070709'}}>
			<AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, rgba(255,170,80,${0.22 * fl}) 0%, rgba(0,0,0,0) 30%)`}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<rect x={W / 2 - 26} y={480} width={52} height={150} rx={6} fill="#efe3c8" />
				<ellipse cx={W / 2} cy={455} rx={18 * fl} ry={40 * fl} fill="#ffb347" opacity={0.95} />
				<ellipse cx={W / 2} cy={462} rx={8} ry={20} fill="#fff4d0" />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: fonts.serif, fontWeight: 700, fontSize: 64, color: K.text, opacity: ease(frame, 10, 30)}}>{v.title}</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 500, fontSize: 34, color: K.dim, opacity: ease(frame, 24, 30)}}>{v.sub}</div>
		</AbsoluteFill>
	);
};

const REASONS = [
	['1', 'Bàn đàm phán'],
	['2', 'Cái giá'],
	['3', 'Sự chuẩn bị'],
];
export const ReasonsScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const items: string[] | undefined = v.items;
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="VÌ SAO KHÔNG KHUẤT PHỤC ĐƯỢC?" />
			<div style={{position: 'absolute', left: 0, right: 0, top: items ? 200 : 310, display: 'flex', justifyContent: 'center', gap: 50}}>
				{REASONS.map(([n, t], i) => {
					const hi = i === v.active;
					const a = ease(frame, i * 5, 14);
					return (
						<div key={i} style={{width: 480, height: items ? 300 : 420, borderRadius: 18, padding: '40px 40px', boxSizing: 'border-box', opacity: a * (hi ? 1 : 0.4),
							background: hi ? 'linear-gradient(180deg, #3a1d1a, #22100e)' : 'rgba(255,255,255,0.04)', border: `3px solid ${hi ? K.vn : 'rgba(255,255,255,0.1)'}`,
							transform: `scale(${hi ? 1 + 0.06 * ease(frame, 8, 16) : 1})`, boxShadow: hi ? `0 30px 80px ${K.vn}44` : undefined}}>
							<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: items ? 100 : 140, lineHeight: 1, color: hi ? K.vn : K.dim}}>{n}</div>
							<div style={{marginTop: 30, fontFamily: fonts.sans, fontWeight: 800, fontSize: 52, color: K.text}}>{t}</div>
						</div>
					);
				})}
			</div>
			{items ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 580, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 24, padding: '0 160px'}}>
					{items.map((it, i) => {
						const a = ease(frame, 20 + i * ((duration - 60) / items.length), 16);
						return (
							<div key={i} style={{opacity: a, transform: `translateY(${(1 - a) * 20}px)`, fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: K.text, background: 'rgba(214,64,52,0.18)',
								border: `2px solid ${K.vn}`, borderRadius: 10, padding: '14px 26px'}}>
								✓ {it}
							</div>
						);
					})}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

export const GoalsScene: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Backdrop />
			<Head kicker="HAI MỤC TIÊU" title="Đạt được mục tiêu nào?" />
			{v.items.map((it: any, i: number) => {
				const st = 20 + i * duration * 0.42;
				const a = ease(frame, st, 18);
				const ok = it.s === 'ok';
				return (
					<div key={i} style={{position: 'absolute', left: 200, top: 340 + i * 240, width: 1520, height: 190, display: 'flex', alignItems: 'center', gap: 50, opacity: a,
						transform: `translateX(${(1 - a) * -40}px)`, borderRadius: 16, background: 'rgba(255,255,255,0.04)', borderLeft: `10px solid ${ok ? K.ok : K.vn}`, padding: '0 50px', boxSizing: 'border-box'}}>
						<div style={{width: 120, height: 120, borderRadius: 60, background: ok ? K.ok : K.vn, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.sans,
							fontWeight: 900, fontSize: 80, color: '#fff', transform: `scale(${ease(frame, st + 14, 12)})`}}>
							{ok ? '✓' : '✗'}
						</div>
						<div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 50, color: K.text}}>{it.t}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

export const OutroScene: React.FC<SceneProps> = ({marks}) => {
	const frame = useCurrentFrame();
	const s1 = marks[1] ?? 1e9;
	const s2 = marks[2] ?? 1e9;
	return (
		<AbsoluteFill>
			<Backdrop glow="#2a2023" />
			<div style={{position: 'absolute', left: 110, top: 170, width: 860}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: K.gold, opacity: ease(frame, s1, 16)}}>CÂU HỎI CHO BẠN</div>
				<div style={{marginTop: 20, fontFamily: fonts.sans, fontWeight: 900, fontSize: 64, lineHeight: 1.2, color: K.text, opacity: ease(frame, s1 + 6, 16)}}>
					Cái tên “Điện Biên Phủ trên không” nói đúng nhất điều gì?
				</div>
				<div style={{marginTop: 60, display: 'inline-block', fontFamily: fonts.sans, fontWeight: 800, fontSize: 40, color: '#fff', background: K.vn, borderRadius: 10, padding: '16px 34px',
					opacity: ease(frame, s2, 16), transform: `scale(${1 + 0.03 * Math.sin(frame / 8)})`}}>
					Đăng ký Dòng Chảy Lịch Sử
				</div>
			</div>
			<div style={{position: 'absolute', right: 110, top: 200, width: 720, opacity: ease(frame, 10, 20)}}>
				<div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: K.gold, marginBottom: 18}}>VIDEO TIẾP THEO</div>
				<div style={{width: 720, height: 405, borderRadius: 14, border: `3px dashed ${K.gold}`, background: 'rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center',
					justifyContent: 'center', textAlign: 'center', padding: 40, boxSizing: 'border-box'}}>
					<div style={{fontFamily: fonts.sans, fontWeight: 900, fontSize: 64, color: K.text}}>Genève 1954</div>
					<div style={{marginTop: 14, fontFamily: fonts.sans, fontWeight: 600, fontSize: 36, color: K.dim}}>Thắng lớn như vậy, vì sao đất nước vẫn bị chia đôi?</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const CREDIT_LINES: [string, number, string][] = [
	['NGUỒN TƯ LIỆU', 50, K.gold],
	['Ảnh: Không quân Mỹ, Lưu trữ Quốc gia Mỹ, Nhà Trắng (public domain) · chi tiết trong mô tả', 28, K.text],
	['Bản đồ, sơ đồ, đồ họa: kênh tự làm (Remotion) · địa hình AWS Terrain Tiles · Natural Earth · vị trí xấp xỉ', 28, K.text],
	['Âm nhạc: Kevin MacLeod (incompetech.com) · CC BY 4.0 · Giọng đọc: AI (vi-VN)', 28, K.text],
	['Tham khảo: Wikipedia (dẫn Tilford, Michel, McCarthy & Allison, Lipsman & Weiss, Langguth, Asselin, Pribbenow),', 24, K.dim],
	['Air & Space Forces Magazine (Boyne), Bảo tàng Không quân Mỹ, HistoryNet (Harder), báo Nhân Dân, VOV, báo Văn Hóa', 24, K.dim],
	['DÒNG CHẢY LỊCH SỬ', 48, K.text],
];
export const CreditsScene: React.FC<SceneProps> = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Backdrop />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 26}}>
				{CREDIT_LINES.map(([t, s, c], i) => (
					<div key={i} style={{fontFamily: fonts.sans, fontWeight: s > 40 ? 900 : 600, fontSize: s, color: c, opacity: ease(frame, i * 6, 20), textAlign: 'center', maxWidth: 1700,
						marginTop: i === CREDIT_LINES.length - 1 ? 40 : 0}}>
						{t}
					</div>
				))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
