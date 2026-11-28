import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {fonts, H, W} from '../lib/theme';
import geo from './geo.json';
import {B52, Head, K, SceneProps, clamp, col, ease, fmt, rand, stepFrame, useStep} from './lib';

type View = {cx: number; cy: number; ppd: number; countries: string[]; rivers: string[]; lakes: string[]};
const EW = geo.EW;
const EH = geo.EH;
const merc = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)) * 180) / Math.PI;
// toạ độ trong khung mở rộng EWxEH (cùng phép chiếu với ảnh nền geo_prep.py)
const base = (v: View, lon: number, lat: number): [number, number] => [(lon - v.cx) * v.ppd + EW / 2, -(merc(lat) - merc(v.cy)) * v.ppd + EH / 2];

type Cam = {lon: number; lat: number; z: number};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Hồ Tây, Trúc Bạch, Hoàn Kiếm: vẽ tay theo toạ độ xấp xỉ
const lake = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 28): [number, number][] =>
	Array.from({length: n}, (_, i) => {
		const a = (i / n) * Math.PI * 2;
		const r = 1 + 0.18 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2);
		return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
	});
const HANOI_LAKES = [lake(105.8195, 21.0575, 0.0165, 0.0115, 1.3), lake(105.8375, 21.0465, 0.004, 0.0025, 2.1), lake(105.8525, 21.0288, 0.0016, 0.0032, 0.4), lake(105.817, 21.0405, 0.0011, 0.0009, 3)];

const Icon: React.FC<{kind: string; c: string; a: number; frame: number}> = ({kind, c, a, frame}) => {
	const p = 1 + 0.08 * Math.sin(frame / 5);
	switch (kind) {
		case 'base':
			return (
				<g opacity={a}>
					<rect x={-14} y={-14} width={28} height={28} rx={4} fill={K.bg0} stroke={c} strokeWidth={3} transform="rotate(45)" />
					<B52 x={0} y={0} size={18} color={c} />
				</g>
			);
		case 'target':
			return (
				<g opacity={a} stroke={c} strokeWidth={3} fill="none">
					<circle r={13 * p} />
					<circle r={4} fill={c} />
					<line x1={-22} x2={-8} y1={0} y2={0} />
					<line x1={8} x2={22} y1={0} y2={0} />
					<line y1={-22} y2={-8} x1={0} x2={0} />
					<line y1={8} y2={22} x1={0} x2={0} />
				</g>
			);
		case 'boom': {
			const pts = Array.from({length: 16}, (_, i) => {
				const r = i % 2 ? 9 : 22 * p;
				const an = (i / 16) * Math.PI * 2;
				return `${Math.cos(an) * r},${Math.sin(an) * r}`;
			}).join(' ');
			const ring = (frame % 45) / 45;
			return (
				<g opacity={a}>
					<circle r={20 + ring * 60} fill="none" stroke={c} strokeWidth={3} opacity={(1 - ring) * 0.8} />
					<polygon points={pts} fill={c} />
					<circle r={6} fill="#ffd9a0" />
				</g>
			);
		}
		case 'cross':
			return (
				<g opacity={a}>
					<circle r={20} fill="#fff" stroke={c} strokeWidth={3} />
					<rect x={-4} y={-12} width={8} height={24} fill={c} />
					<rect x={-12} y={-4} width={24} height={8} fill={c} />
				</g>
			);
		case 'crash': {
			const ring = (frame % 50) / 50;
			return (
				<g opacity={a}>
					{[0, 0.33, 0.66].map((o) => {
						const r = ((ring + o) % 1);
						return <circle key={o} r={14 + r * 50} fill="none" stroke={K.usSoft} strokeWidth={2} opacity={(1 - r) * 0.7} />;
					})}
					<B52 x={0} y={0} size={44} angle={130} color={c} />
				</g>
			);
		}
		case 'star': {
			const pts = Array.from({length: 10}, (_, i) => {
				const r = i % 2 ? 9 : 22;
				const an = (i / 10) * Math.PI * 2 - Math.PI / 2;
				return `${Math.cos(an) * r},${Math.sin(an) * r}`;
			}).join(' ');
			return <polygon points={pts} fill={c} stroke="#ffe08a" strokeWidth={2} opacity={a} transform={`scale(${p})`} />;
		}
		default:
			return (
				<g opacity={a}>
					<circle r={16 * p} fill="none" stroke={c} strokeWidth={2} opacity={0.6} />
					<circle r={8} fill={c} stroke={K.bg0} strokeWidth={3} />
				</g>
			);
	}
};

const Label: React.FC<{x: number; y: number; text: string; sub?: string; c: string; a: number; left?: boolean}> = ({x, y, text, sub, c, a, left}) => (
	<div style={{position: 'absolute', left: left ? undefined : x + 30, right: left ? W - x + 30 : undefined, top: y - 24, opacity: a, transform: `translateX(${(1 - a) * (left ? 16 : -16)}px)`,
		textAlign: left ? 'right' : 'left'}}>
		<div style={{display: 'inline-block', fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, color: K.text, background: 'rgba(8,9,12,0.78)', padding: '4px 12px', borderRadius: 6,
			borderLeft: left ? undefined : `4px solid ${c}`, borderRight: left ? `4px solid ${c}` : undefined, whiteSpace: 'nowrap'}}>
			{text}
		</div>
		{sub ? (
			<div style={{marginTop: 6, fontFamily: fonts.sans, fontWeight: 600, fontSize: 24, color: c === K.gold ? K.gold : '#ffd2c8', background: 'rgba(8,9,12,0.7)', padding: '3px 10px',
				borderRadius: 5, maxWidth: 560, display: 'inline-block'}}>
				{sub}
			</div>
		) : null}
	</div>
);

const qpt = (a: [number, number], c: [number, number], b: [number, number], t: number): [number, number] => [
	(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
	(1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];
const ctrl = (a: [number, number], b: [number, number], bend: number): [number, number] => {
	const mx = (a[0] + b[0]) / 2;
	const my = (a[1] + b[1]) / 2;
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	return [mx - dy * bend, my + dx * bend];
};
const polyAt = (pts: [number, number][], t: number): [number, number, number] => {
	const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	const tot = segs.reduce((s, x) => s + x, 0);
	let d = Math.max(0, Math.min(1, t)) * tot;
	for (let i = 0; i < segs.length; i++) {
		if (d <= segs[i] || i === segs.length - 1) {
			const u = segs[i] ? Math.min(1, d / segs[i]) : 0;
			const p = pts[i];
			const q = pts[i + 1];
			return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 90];
		}
		d -= segs[i];
	}
	return [pts[0][0], pts[0][1], 0];
};
const pathD = (pts: [number, number][]) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');

export const MapView: React.FC<SceneProps> = ({v, duration, marks}) => {
	const frame = useCurrentFrame();
	const sb = v.stepBase ?? 0;
	const step = useStep(marks, sb);
	const view = (geo.views as Record<string, View>)[v.view];
	// camera theo bước
	const cams: [number, number, number, number][] = v.cam;
	let cam: Cam = {lon: cams[0][1], lat: cams[0][2], z: cams[0][3]};
	for (let i = 1; i < cams.length; i++) {
		const [k, lon, lat, z] = cams[i];
		if (step < k) break;
		const sf = stepFrame(marks, k, sb);
		const t = interpolate(frame, [sf, sf + 45], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
		cam = {lon: lerp(cam.lon, lon, t), lat: lerp(cam.lat, lat, t), z: lerp(cam.z, z, t)};
	}
	if (v.drift) {
		const t = interpolate(frame, [0, duration], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
		cam = {lon: lerp(cam.lon, v.drift[0], t), lat: lerp(cam.lat, v.drift[1], t), z: lerp(cam.z, v.drift[2], t)};
	} else {
		cam = {...cam, z: cam.z * (1 + 0.04 * (frame / Math.max(1, duration)))};
	}
	const cb = base(view, cam.lon, cam.lat);
	const S = (lon: number, lat: number): [number, number] => {
		const b = base(view, lon, lat);
		return [(b[0] - cb[0]) * cam.z + W / 2, (b[1] - cb[1]) * cam.z + H / 2];
	};
	const kmPx = (km: number, lat: number) => (km / (111.32 * Math.cos((lat * Math.PI) / 180))) * view.ppd * cam.z;
	const night = !!v.night;
	const layers: any[] = v.layers ?? [];
	const at = (L: any, i = 0) => stepFrame(marks, L.at ?? 0, sb) + (v.seq ? i * 14 : 0) + Math.round((L.delay ?? 0) * 30);
	const svgEls: React.ReactNode[] = [];
	const htmlEls: React.ReactNode[] = [];
	layers.forEach((L, i) => {
		const st = at(L, i);
		if (frame < st && st > -999) return;
		const a = ease(frame, st, 16);
		const lf = frame - st;
		if (L.k === 'pt') {
			const [x, y] = S(L.lon, L.lat);
			svgEls.push(
				<g key={i} transform={`translate(${x},${y}) scale(${0.6 + 0.4 * a})`}>
					<Icon kind={L.icon} c={col(L.c)} a={a} frame={frame} />
				</g>,
			);
			htmlEls.push(<Label key={i} x={x} y={y} text={L.label} sub={L.sub} c={col(L.c)} a={ease(frame, st + 8, 16)} left={x > 1350} />);
		} else if (L.k === 'route' || L.k === 'stream') {
			const A = S(...(L.a as [number, number]));
			const B = S(...(L.b as [number, number]));
			const C = ctrl(A, B, L.bend ?? 0.15);
			const pts = Array.from({length: 60}, (_, j) => qpt(A, C, B, j / 59));
			const draw = interpolate(lf, [0, 70], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
			const len = pts.slice(1).reduce((s, p, j) => s + Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]), 0);
			svgEls.push(
				<path key={`r${i}`} d={pathD(pts)} fill="none" stroke={col(L.c)} strokeWidth={4} strokeDasharray={`${len * draw} ${len}`} opacity={0.85} strokeLinecap="round" />,
			);
			if (L.k === 'route') {
				const [px, py, ang] = polyAt(pts, draw);
				if (draw < 1) svgEls.push(<B52 key={`p${i}`} x={px} y={py} size={44} angle={ang} color={K.usSoft} glow />);
				const mid = qpt(A, C, B, 0.5);
				const km = interpolate(lf, [10, 75], [0, L.km], {...clamp, easing: Easing.out(Easing.cubic)});
				htmlEls.push(
					<div key={`k${i}`} style={{position: 'absolute', left: mid[0] - 140, top: mid[1] - 80, width: 280, textAlign: 'center', opacity: ease(frame, st + 10, 14)}}>
						<div style={{display: 'inline-block', fontFamily: fonts.sans, fontWeight: 900, fontSize: 60, color: K.text, background: 'rgba(8,9,12,0.8)', borderRadius: 10, padding: '4px 18px',
							border: `2px solid ${col(L.c)}`, whiteSpace: 'nowrap'}}>
							≈ {fmt(km)} km
						</div>
					</div>,
				);
			} else {
				const n = L.n as number;
				const spread = Math.max(60, duration - st - 40);
				let left = 0;
				for (let j = 0; j < n; j++) {
					const t0 = st + (j / n) * spread * 0.75;
					const tt = (frame - t0) / 120;
					if (tt < 0) continue;
					left++;
					if (tt > 1) continue;
					const off = ((rand(j) - 0.5) * 22);
					const [px, py, ang] = polyAt(pts, tt);
					svgEls.push(<B52 key={`s${i}_${j}`} x={px + off} y={py + off * 0.6} size={22} angle={ang} color={K.usSoft} opacity={0.9} />);
				}
				const [bx, by] = A;
				if (!L.nocount) htmlEls.push(
					<div key={`n${i}`} style={{position: 'absolute', left: bx - 260, top: by + 50, width: 320, textAlign: 'center', fontFamily: fonts.sans, opacity: a}}>
						<div style={{fontWeight: 900, fontSize: 110, color: K.usSoft, lineHeight: 1}}>{left}</div>
						<div style={{fontWeight: 700, fontSize: 28, color: K.text}}>B-52 đã cất cánh</div>
					</div>,
				);
			}
		} else if (L.k === 'siren') {
			const [x, y] = S(L.lon, L.lat);
			for (let r = 0; r < 3; r++) {
				const u = ((frame + r * 25) % 75) / 75;
				svgEls.push(<circle key={`sr${i}_${r}`} cx={x} cy={y} r={30 + u * 420} fill="none" stroke={K.vn} strokeWidth={4} opacity={(1 - u) * 0.6 * a} />);
			}
			// đèn pha quét trời
			[-1, 0, 1].forEach((s, j) => {
				const ang = -90 + s * 28 + 16 * Math.sin(frame / (38 + j * 7) + j * 2);
				const rad = (ang * Math.PI) / 180;
				const bx = W / 2 + s * 520;
				const len = 1500;
				const ex = bx + Math.cos(rad) * len;
				const ey = H + Math.sin(rad) * len;
				const wx = Math.cos(rad + Math.PI / 2) * 70;
				const wy = Math.sin(rad + Math.PI / 2) * 70;
				svgEls.push(<polygon key={`sl${j}`} points={`${bx},${H} ${ex + wx},${ey + wy} ${ex - wx},${ey - wy}`} fill="url(#beam)" opacity={0.5 * a} />);
			});
		} else if (L.k === 'sams') {
			(L.pts as [number, number][]).forEach((p, j) => {
				const [x, y] = S(p[0], p[1]);
				const aa = ease(frame, st + j * 8, 14);
				const r = kmPx(L.r, p[1]);
				svgEls.push(
					<g key={`sa${i}_${j}`} opacity={aa}>
						<circle cx={x} cy={y} r={r} fill="rgba(214,64,52,0.10)" stroke={K.vn} strokeWidth={2.5} strokeDasharray="10 8" />
						<polygon points={`${x},${y - 14} ${x + 9},${y + 8} ${x - 9},${y + 8}`} fill={K.vn} />
					</g>,
				);
				if (L.fire) {
					const tgt = S(105.74, 21.03);
					const cyc = (frame - st - j * 23) % 70;
					if (frame - st - j * 23 > 0 && cyc < 40) {
						const u = cyc / 40;
						const mx = x + (tgt[0] - x) * u;
						const my = y + (tgt[1] - y) * u - Math.sin(u * Math.PI) * 60;
						svgEls.push(<line key={`mf${i}_${j}`} x1={x} y1={y} x2={mx} y2={my} stroke="#ffb07a" strokeWidth={3} opacity={0.8} />);
						svgEls.push(<circle key={`mh${i}_${j}`} cx={mx} cy={my} r={6} fill="#fff1c9" />);
					}
				}
			});
		} else if (L.k === 'tactic1') {
			const route: [number, number][] = [[105.25, 21.62], [105.60, 21.33], [105.855, 21.075], [105.83, 20.995], [105.70, 20.98], [105.35, 21.02]].map((p) => S(p[0], p[1]));
			const band = pathD(route);
			svgEls.push(<path key="c1" d={band} fill="none" stroke={K.us} strokeWidth={46 * cam.z} strokeOpacity={0.13} strokeLinejoin="round" strokeLinecap="round" />);
			svgEls.push(<path key="c2" d={band} fill="none" stroke={K.us} strokeWidth={3} strokeDasharray="14 10" opacity={0.8} />);
			const speed = L.fast ? 150 : 240;
			[0, 1, 2].forEach((w) => {
				const u = ((lf + w * (speed / 3)) % speed) / speed;
				[0, 1, 2].forEach((j) => {
					const [px, py, ang] = polyAt(route, u - j * 0.018);
					svgEls.push(<B52 key={`w${w}_${j}`} x={px} y={py} size={34} angle={ang} color={K.usSoft} />);
				});
				const [lx, ly] = polyAt(route, u);
				if (u < 0.45) htmlEls.push(
					<div key={`wl${w}`} style={{position: 'absolute', left: lx + 34, top: ly - 18, fontFamily: fonts.sans, fontWeight: 700, fontSize: 22, color: K.usSoft, opacity: 0.9}}>Đợt {w + 1}</div>,
				);
			});
			const facts = ['Cùng hành lang', 'Cùng độ cao, cùng khoảng cách', 'Giờ giấc lặp lại'];
			htmlEls.push(
				<div key="tf" style={{position: 'absolute', right: 80, top: 210, width: 470}}>
					{facts.map((f, j) => {
						const aa = ease(frame, st + 30 + j * 22, 16);
						return (
							<div key={f} style={{opacity: aa, transform: `translateX(${(1 - aa) * 30}px)`, marginBottom: 14, fontFamily: fonts.sans, fontWeight: 700, fontSize: 32, color: K.text,
								background: 'rgba(8,9,12,0.8)', borderLeft: `5px solid ${K.us}`, padding: '10px 18px', borderRadius: 6}}>
								{f}
							</div>
						);
					})}
				</div>,
			);
		} else if (L.k === 'ptt') {
			const c = S(105.80, 21.005);
			const r = 120 * Math.min(1.4, cam.z);
			const pulse = 1 + 0.06 * Math.sin(frame / 6);
			svgEls.push(<circle key="pt1" cx={c[0]} cy={c[1]} r={r * pulse} fill="rgba(214,64,52,0.18)" stroke={K.vn} strokeWidth={4} opacity={a} />);
			// gió ngược: thổi từ tây sang đông
			for (let j = 0; j < 5; j++) {
				const y = c[1] - 160 + j * 70;
				const x0 = c[0] - 560 + ((lf * 4 + j * 90) % 240);
				svgEls.push(
					<g key={`wd${j}`} opacity={0.75 * a}>
						<line x1={x0} y1={y} x2={x0 + 120} y2={y} stroke={K.gold} strokeWidth={3} strokeLinecap="round" />
						<polygon points={`${x0 + 132},${y} ${x0 + 116},${y - 8} ${x0 + 116},${y + 8}`} fill={K.gold} />
					</g>,
				);
			}
			htmlEls.push(
				<div key="ptl" style={{position: 'absolute', left: c[0] - 240, top: c[1] + r + 18, width: 480, textAlign: 'center', opacity: a}}>
					<div style={{display: 'inline-block', fontFamily: fonts.sans, fontWeight: 800, fontSize: 34, color: '#fff', background: K.vn, padding: '6px 18px', borderRadius: 6}}>Vòng quay sau mục tiêu</div>
					<div style={{marginTop: 8, fontFamily: fonts.sans, fontWeight: 600, fontSize: 26, color: K.gold, background: 'rgba(8,9,12,0.8)', display: 'inline-block', padding: '4px 12px', borderRadius: 6}}>
						quay gắt về phía tây · gió ngược · bay chậm lại
					</div>
				</div>,
			);
		} else if (L.k === 'tactic2') {
			const T = S(105.855, 21.045);
			const dirs = [-160, -120, -75, -30, 15, 60, 110, 150];
			dirs.forEach((dg, j) => {
				const rad = (dg * Math.PI) / 180;
				const R = 900;
				const A: [number, number] = [T[0] + Math.cos(rad) * R, T[1] + Math.sin(rad) * R * 0.75];
				const end: [number, number] = [T[0] + Math.cos(rad) * 70, T[1] + Math.sin(rad) * 52];
				const pts = Array.from({length: 30}, (_, q) => qpt(A, ctrl(A, end, 0.08 * (j % 2 ? 1 : -1)), end, q / 29));
				const d = ease(frame, st + j * 6, 40);
				const len = pts.slice(1).reduce((s, p, q) => s + Math.hypot(p[0] - pts[q][0], p[1] - pts[q][1]), 0);
				svgEls.push(<path key={`t2${j}`} d={pathD(pts)} fill="none" stroke={K.us} strokeWidth={j % 3 === 0 ? 5 : 3} strokeDasharray={j % 2 ? '16 10' : undefined} opacity={0.75}
					strokeDashoffset={0} style={{}} strokeLinecap="round" />);
				const u = ((lf * 1.0 + j * 17) % 110) / 110;
				const [px, py, ang] = polyAt(pts, Math.min(u, d));
				svgEls.push(<B52 key={`t2p${j}`} x={px} y={py} size={30} angle={ang} color={K.usSoft} />);
				if (d < 1) svgEls.push(<rect key={`mask${j}`} x={0} y={0} width={0} height={0} />);
			});
			svgEls.push(<circle key="t2c" cx={T[0]} cy={T[1]} r={60 + 6 * Math.sin(frame / 5)} fill="rgba(214,64,52,0.22)" stroke={K.vn} strokeWidth={3} />);
		} else if (L.k === 'clock15') {
			const m = interpolate(lf, [0, Math.max(30, duration - st - 20)], [0, 15], clamp);
			const ang = (m / 15) * Math.PI * 2;
			const cx = W - 230;
			const cy = 300;
			const r = 110;
			const ex = cx + Math.sin(ang) * r;
			const ey = cy - Math.cos(ang) * r;
			svgEls.push(
				<g key="ck" opacity={a}>
					<circle cx={cx} cy={cy} r={r + 14} fill="rgba(8,9,12,0.85)" stroke={K.gold} strokeWidth={3} />
					<path d={`M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${ang > Math.PI ? 1 : 0} 1 ${ex},${ey} Z`} fill={K.vn} opacity={0.85} />
				</g>,
			);
			htmlEls.push(
				<div key="ckt" style={{position: 'absolute', left: cx - 160, top: cy + r + 26, width: 320, textAlign: 'center', fontFamily: fonts.sans, opacity: a}}>
					<div style={{fontWeight: 900, fontSize: 64, color: K.text}}>{Math.floor(m)} phút</div>
					<div style={{fontWeight: 600, fontSize: 24, color: K.dim}}>khung thả bom (theo Harder)</div>
				</div>,
			);
		} else if (L.k === 'evac') {
			const [x, y] = S(L.lon, L.lat);
			for (let j = 0; j < 8; j++) {
				const an = (j / 8) * Math.PI * 2 + 0.3;
				const u = ((lf + j * 5) % 60) / 60;
				const r0 = 40 + u * 170;
				svgEls.push(
					<g key={`ev${i}_${j}`} opacity={a * (1 - u * 0.7)}>
						<line x1={x + Math.cos(an) * 30} y1={y + Math.sin(an) * 30} x2={x + Math.cos(an) * r0} y2={y + Math.sin(an) * r0} stroke={K.gold} strokeWidth={4} strokeLinecap="round" />
						<circle cx={x + Math.cos(an) * r0} cy={y + Math.sin(an) * r0} r={7} fill={K.gold} />
					</g>,
				);
			}
		} else if (L.k === 'ruler') {
			const A = S(...(L.a as [number, number]));
			const B = S(...(L.b as [number, number]));
			const d = ease(frame, st, 30);
			svgEls.push(<line key="ru" x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * d} y2={A[1] + (B[1] - A[1]) * d} stroke={K.gold} strokeWidth={4} strokeDasharray="12 8" />);
			htmlEls.push(
				<div key="rul" style={{position: 'absolute', left: (A[0] + B[0]) / 2 - 100, top: (A[1] + B[1]) / 2 + 26, width: 200, textAlign: 'center', opacity: ease(frame, st + 20, 14),
					fontFamily: fonts.sans, fontWeight: 900, fontSize: 46, color: K.gold, textShadow: '0 2px 10px #000'}}>
					{L.label}
				</div>,
			);
		} else if (L.k === 'lat') {
			const y = S(cam.lon, L.lat)[1];
			const d = ease(frame, st, 40);
			svgEls.push(<rect key="lh" x={0} y={0} width={W} height={y} fill="rgba(111,163,221,0.08)" opacity={d} />);
			svgEls.push(<line key="ll" x1={0} y1={y} x2={W * d} y2={y} stroke={K.gold} strokeWidth={4} strokeDasharray="20 10" />);
			htmlEls.push(
				<div key="llt" style={{position: 'absolute', left: 80, top: y + 14, opacity: ease(frame, st + 25, 16), fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, color: K.gold,
					background: 'rgba(8,9,12,0.8)', padding: '6px 14px', borderRadius: 6}}>
					{L.label}
				</div>,
			);
		} else if (L.k === 'crossfire') {
			const P = S(L.lon, L.lat);
			const t = interpolate(lf, [0, 300], [0, 1], clamp);
			const px = P[0] - 220 + t * 440;
			const py = P[1];
			svgEls.push(<B52 key="cfp" x={px} y={py} size={70} angle={90} color={K.usSoft} glow />);
			for (let j = 0; j < 4; j++) {
				const an = (j / 4) * Math.PI * 2 + 0.6;
				const sx = P[0] + Math.cos(an) * 420;
				const sy = P[1] + Math.sin(an) * 300;
				svgEls.push(<polygon key={`cfs${j}`} points={`${sx},${sy - 16} ${sx + 11},${sy + 9} ${sx - 11},${sy + 9}`} fill={K.vn} opacity={ease(frame, st + j * 6, 12)} />);
				const cyc = (lf - 20 - j * 13) % 80;
				if (lf > 20 + j * 13 && cyc < 45) {
					const u = cyc / 45;
					svgEls.push(<line key={`cfl${j}`} x1={sx} y1={sy} x2={sx + (px - sx) * u} y2={sy + (py - sy) * u} stroke="#ffb07a" strokeWidth={3} />);
					if (u > 0.9) svgEls.push(<circle key={`cfb${j}`} cx={px} cy={py} r={30 + rand(j + lf) * 20} fill="#ffcf8a" opacity={0.5} />);
				}
				htmlEls.push(
					<div key={`cft${j}`} style={{position: 'absolute', left: sx - 100, top: sy + 18, width: 200, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 700, fontSize: 24, color: K.vnSoft,
						opacity: ease(frame, st + j * 6, 12)}}>
						Trận địa {j + 1}
					</div>,
				);
			}
			htmlEls.push(
				<div key="cfq" style={{position: 'absolute', left: P[0] - 300, top: P[1] - 190, width: 600, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 800, fontSize: 40, color: K.text,
					opacity: ease(frame, st + 80, 20)}}>
					Ai bắn trúng? Trúng mấy chiếc?
				</div>,
			);
		}
	});
	// lớp nền vector (theo camera)
	const tf = `translate(${W / 2 - cb[0] * cam.z}px, ${H / 2 - cb[1] * cam.z}px) scale(${cam.z})`;
	const sw = (w: number) => w / cam.z;
	const hanoi = v.view === 'hanoi';
	const lakes = hanoi ? HANOI_LAKES.map((l) => pathD(l.map((p) => base(view, p[0], p[1]))) + 'Z') : view.lakes;
	const riverLab = hanoi ? S(105.885, 21.055) : null;
	return (
		<AbsoluteFill style={{background: '#0c0f12', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: EW, height: EH, transformOrigin: '0 0', transform: tf}}>
				<Img src={staticFile(`video09/maps/${v.view}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: EW, height: EH,
					filter: night ? 'brightness(0.55) saturate(0.7) hue-rotate(-12deg)' : 'brightness(0.95)'}} />
				<svg width={EW} height={EH} style={{position: 'absolute', left: 0, top: 0}}>
					{hanoi
						? Array.from({length: 140}, (_, j) => {
								// lưới phố mờ quanh trung tâm (minh họa, không phải bản đồ phố thật)
								const c = base(view, 105.845, 21.03);
								const ang = rand(j) * Math.PI;
								const r = Math.sqrt(rand(j + 99)) * 520;
								const x = c[0] + Math.cos(rand(j + 7) * 6.28) * r;
								const y = c[1] + Math.sin(rand(j + 7) * 6.28) * r * 0.9;
								const l = 40 + rand(j + 3) * 120;
								return <line key={j} x1={x} y1={y} x2={x + Math.cos(ang) * l} y2={y + Math.sin(ang) * l} stroke={night ? '#e8c77a' : '#c9b78f'} strokeWidth={sw(1.4)} opacity={night ? 0.22 : 0.18} />;
							})
						: null}
					{view.countries.map((d, j) => <path key={`c${j}`} d={d} fill="none" stroke="#a89a7c" strokeWidth={sw(1.6)} opacity={0.45} strokeDasharray={`${sw(6)} ${sw(5)}`} />)}
					{view.rivers.map((d, j) => <path key={`r${j}`} d={d} fill="none" stroke="#4f8fa8" strokeWidth={sw(hanoi ? 26 : 2.4)} opacity={hanoi ? 0.75 : 0.8} strokeLinecap="round" strokeLinejoin="round" />)}
					{lakes.map((d, j) => <path key={`l${j}`} d={d} fill="#2f5f73" opacity={0.85} />)}
				</svg>
			</div>
			{night ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(10,20,40,0) 40%, rgba(5,8,16,0.65) 100%)'}} /> : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
						<stop offset="0" stopColor="#fff6d8" stopOpacity="0.55" />
						<stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
					</linearGradient>
				</defs>
				{svgEls}
			</svg>
			{htmlEls}
			{hanoi && riverLab ? (
				<div style={{position: 'absolute', left: riverLab[0], top: riverLab[1], fontFamily: fonts.serifItalic, fontStyle: 'italic', fontSize: 28, color: '#8fc3d6', opacity: 0.8,
					transform: 'rotate(-38deg)'}}>
					Sông Hồng
				</div>
			) : null}
			<Head kicker={v.title} title={undefined} sub={undefined} />
			{v.sub ? (
				<div style={{position: 'absolute', left: 80, top: 112, fontFamily: fonts.sans, fontWeight: 600, fontSize: 28, color: K.text, textShadow: '0 2px 10px #000',
					opacity: ease(frame, 6, 16)}}>
					{v.sub}
				</div>
			) : null}
		</AbsoluteFill>
	);
};
