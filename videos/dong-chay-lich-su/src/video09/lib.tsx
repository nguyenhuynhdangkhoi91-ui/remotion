import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {fonts, H, W} from '../lib/theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const FPS = 30;

// Màu riêng của video 9: đỏ son (Việt Nam), xanh thép (Mỹ), vàng dịu (trung tính)
export const K = {
	bg0: '#0b0d10',
	bg1: '#1a1d22',
	vn: '#d64034',
	vnSoft: '#f08a7e',
	us: '#6fa3dd',
	usSoft: '#a9c8ec',
	gold: '#e8c77a',
	goldDeep: '#c9a14e',
	text: '#f2ede2',
	dim: '#a9a294',
	faint: '#5d584e',
	ok: '#3fae7a',
};

export const col = (c?: string) => (c === 'vn' ? K.vn : c === 'us' ? K.us : c === 'ok' ? K.ok : c === 'dim' ? K.dim : K.gold);

export type SceneProps = {v: any; duration: number; marks: number[]};

// Bước hiện tại = số câu đã bắt đầu (tính cả stepBase khi cảnh nối tiếp cảnh trước)
export const useStep = (marks: number[], base = 0) => {
	const frame = useCurrentFrame();
	let s = -1;
	for (const m of marks) if (frame >= m) s++;
	return Math.max(0, s) + base;
};
// Khung hình (trong cảnh) khi bước k bắt đầu; bước đã qua từ cảnh trước -> rất âm (hiện sẵn)
export const stepFrame = (marks: number[], k: number, base = 0) => {
	const i = k - base;
	if (i <= 0) return i < 0 ? -1000 : 0;
	return marks[i] ?? 1e9;
};
export const ease = (frame: number, start: number, len = 18) => interpolate(frame, [start, start + len], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// hạt nhiễu cố định
export const rand = (seed: number) => {
	const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};

export const Backdrop: React.FC<{tint?: string; glow?: string}> = ({tint, glow}) => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, ${glow ?? '#262a31'} 0%, ${K.bg0} 72%)`}}>
		{tint ? <AbsoluteFill style={{background: tint}} /> : null}
		<Img src={staticFile('common/grain.png')} style={{position: 'absolute', inset: 0, width: W, height: H, opacity: 0.16, mixBlendMode: 'overlay'}} />
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
	</AbsoluteFill>
);

// Tiêu đề góc trên trái, dùng chung cho mọi cảnh đồ họa
export const Head: React.FC<{kicker?: string; title?: string; sub?: string; delay?: number; color?: string}> = ({kicker, title, sub, delay = 0, color}) => {
	const frame = useCurrentFrame();
	const a = ease(frame, delay, 16);
	if (!title && !kicker) return null;
	return (
		<div style={{position: 'absolute', left: 80, top: 64, opacity: a, transform: `translateX(${(1 - a) * -24}px)`, maxWidth: 1500}}>
			{kicker ? (
				<div style={{display: 'inline-block', fontFamily: fonts.sans, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: K.bg0, background: color ?? K.gold, padding: '6px 14px', borderRadius: 4}}>
					{kicker}
				</div>
			) : null}
			{title ? <div style={{marginTop: kicker ? 14 : 0, fontFamily: fonts.sans, fontWeight: 800, fontSize: 54, color: K.text, lineHeight: 1.15, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{title}</div> : null}
			{sub ? <div style={{marginTop: 8, fontFamily: fonts.sans, fontWeight: 500, fontSize: 28, color: K.dim}}>{sub}</div> : null}
		</div>
	);
};

export const Source: React.FC<{text?: string; delay?: number}> = ({text, delay = 20}) => {
	const frame = useCurrentFrame();
	if (!text) return null;
	return (
		<div style={{position: 'absolute', left: 80, bottom: 150, fontFamily: fonts.sans, fontSize: 22, color: K.dim, opacity: 0.85 * ease(frame, delay, 20), maxWidth: 1500}}>
			Nguồn: {text}
		</div>
	);
};

// B-52 nhìn từ trên xuống, mũi hướng lên, hộp 100x100 tâm (0,0)
const HALF: [number, number][] = [
	[0, -50], [2.2, -47], [3.4, -42], [3.4, -8], [46, 17], [47.5, 21], [3.4, 9], [3.4, 35], [16, 45], [16.5, 48], [3.2, 44], [2, 50], [0, 50],
];
export const B52_PATH = (() => {
	const right = HALF.map(([x, y]) => `${x},${y}`);
	const left = [...HALF].reverse().map(([x, y]) => `${-x},${y}`);
	return 'M' + [...right, ...left].join('L') + 'Z';
})();
export const B52: React.FC<{x: number; y: number; size: number; angle?: number; color?: string; opacity?: number; glow?: boolean}> = ({x, y, size, angle = 0, color = K.us, opacity = 1, glow}) => (
	<g transform={`translate(${x},${y}) rotate(${angle}) scale(${size / 100})`} opacity={opacity}>
		{glow ? <path d={B52_PATH} fill={color} opacity={0.35} transform="scale(1.25)" style={{filter: 'blur(6px)'}} /> : null}
		<path d={B52_PATH} fill={color} />
		{[12, 26, -12, -26].map((ex) => {
			const ly = -8 + ((Math.abs(ex) - 3.4) * 25) / 42.6;
			return <rect key={ex} x={ex - 1.8} y={ly - 4} width={3.6} height={8} rx={1.4} fill={color} />;
		})}
	</g>
);
