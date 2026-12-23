import { ArrowLeft, ArrowRight, Mail, MapPin, Menu, MessageCircle, Phone, Sparkles, Layers3, Workflow, BadgeCheck, CircleDot, LayoutGrid, Monitor, Box, Cpu, X } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';
import BorderGlow from './components/BorderGlow';
import MotionMasonry, { type MotionItem } from './components/MotionMasonry';
import TiltedPortraitCard from './components/TiltedPortraitCard';
import Grainient from './components/Grainient';
import MediaProgressLoader, { HoverPriorityMedia, ViewportAutoMedia } from './components/MediaProgressLoader';
import JellyRadio from './components/JellyRadio';
import { cdnAsset } from './lib/assetCdn';
// 设计说明页整页内联（?raw），iframe 用 srcDoc 渲染：不发独立请求，任何环境都不会被当作文件下载。
import fundDocsHtml from './assets/fund-docs.html?raw';

// Responsive variants live in the same folder as their source file (no more
// mirrored /optimized tree), so the derived path is just a suffix swap.
// Each module ships exactly one width: project detail boards are unreadable at
// 640 so they carry 1280 only, while project covers and contact art are small
// display surfaces that carry 640 only.
const imageVariantWidth = (src: string) => (src.startsWith('/work/projects/') ? 1280 : 640);
const optimizedImageSrc = (src: string) => {
  if (!/\.(png|jpe?g)$/i.test(src)) return cdnAsset(src);
  return cdnAsset(src.replace(/\.(png|jpe?g)$/i, `-${imageVariantWidth(src)}.webp`));
};
const optimizedImageSrcSet = (src: string, includeSrcSet = false) => {
  if (!/\.(png|jpe?g)$/i.test(src)) return undefined;
  // One variant per module: srcSet has nothing to choose from unless a caller
  // explicitly wants the width descriptor published.
  if (!includeSrcSet) return undefined;
  const base = src.replace(/\.(png|jpe?g)$/i, '');
  const width = imageVariantWidth(src);
  // Width descriptor must stay outside the URL or srcSet parsing breaks.
  return `${cdnAsset(`${base}-${width}.webp`)} ${width}w`;
};
const optimizedVideoPoster = (src?: string) => {
  if (!src) return undefined;
  const filename = src.split('/').pop()?.replace(/\.[^.]+$/, '.webp');
  return filename ? cdnAsset(`/work/posters/${filename}`) : undefined;
};

// Only assets that have NO counterpart elsewhere in public/ live here (large
// video/gif sources). They are uploaded to COS under the same relative path as
// everything else, so local preview and production stay byte-identical.
const LOCAL_ASSET_BASE = '/local-assets';
const localAsset = (key: string) => `${LOCAL_ASSET_BASE}/${key.replace(/^\/+/, '')}`;
// Legacy COS keys are kept as the data-source vocabulary, but they now only
// resolve to their dist path — the bucket mirrors public/ 1:1.
const LOCAL_VIDEO_KEY_MAP: Record<string, string> = {
  'portfolio/project1-detail/gift-collection.mp4': 'work/projects/project-01/gift-collection.mp4',
  'portfolio/project2-detail/ui-motion.mp4': 'work/projects/project-02/ui-motion.mp4',
  'portfolio/project6-detail/dog-demo.mp4': 'work/projects/project-06/dog-demo.mp4',
  'portfolio/project7-detail/live-gift-2020.mp4': 'work/projects/project-07/live-gift-2020.mp4',
};
const homeAssetLocal = (key: string) => {
  if (key === 'hero/home-hero.webp') return '/hero/home-hero.webp';
  if (key.startsWith('about-avatar/')) {
    const name = key.slice('about-avatar/'.length);
    return name === 'about-avatar.webp' ? '/about/about-avatar-1280.webp' : `/about/${name}`;
  }
  if (key.startsWith('gallery/')) return `/work/covers/${key.slice('gallery/'.length)}`;
  if (key.startsWith('hover-motion/')) return localAsset(`work/${key}`);
  return localAsset(`portfolio/home/${key}`);
};
const homeAsset = (key: string) => cdnAsset(homeAssetLocal(key));
const cosAsset = (key: string) => cdnAsset(localAsset(LOCAL_VIDEO_KEY_MAP[key] ?? key));

const navItems = [
  { label: '首页', href: '#top' },
  { label: '经历', href: '#about' },
  { label: '项目', href: '#work' },
  { label: '优势', href: '#strengths' },
];

const stats = [
  { value: '8+', label: '年互联网设计经验' },
  { value: '2017-2026', label: 'MG动画 / 3D / 动效 / UI / AI辅助' },
  { value: '10倍+', label: '直播间流水增长' },
  { value: '3–5 人', label: '团队协作与管理经验' },
];

const project1DetailImages = [
  '/work/projects/project-01/board-22.png',
  '/work/projects/project-01/board-23.png',
  '/work/projects/project-01/board-24.png',
  '/work/projects/project-01/board-25.png',
  '/work/projects/project-01/board-26.png',
  '/work/projects/project-01/board-27.png',
  '/work/projects/project-01/board-28.png',
  '/work/projects/project-01/board-28.webp',
  '/work/projects/project-01/board-28-1.jpg',
  '/work/projects/project-01/board-29.png',
  '/work/projects/project-01/item-003.jpg',
  '/work/projects/project-01/duo-2.webp',
  '/work/projects/project-01/duo-3.webp',
  '/work/projects/project-01/duo-4.webp',
  '/work/projects/project-01/duo-5.webp',
  '/work/projects/project-01/duo-6.webp',
  '/work/projects/project-01/item-004.jpg',
  '/work/projects/project-01/item-004.webp',
  '/work/projects/project-01/item-005.jpg',
  '/work/projects/project-01/item-005.webp',
  '/work/projects/project-01/item-006.jpg',
  '/work/projects/project-01/item-007.jpg',
  '/work/projects/project-01/item-007.webp',
  '/work/projects/project-01/item-008.jpg',
  '/work/projects/project-01/item-009.jpg',
  '/work/projects/project-01/item-009.webp',
  '/work/projects/project-01/item-010.jpg',
  '/work/projects/project-01/item-011.jpg',
  '/work/projects/project-01/item-012.jpg',
  '/work/projects/project-01/item-013.jpg',
  '/work/projects/project-01/item-013.webp',
  '/work/projects/project-01/item-014.jpg',
  '/work/projects/project-01/item-014.webp',
  '/work/projects/project-01/item-016.jpg',
  '/work/projects/project-01/item-017.jpg',
  '/work/projects/project-01/item-017.webp',
  '/work/projects/project-01/item-018.jpg',
  '/work/projects/project-01/item-019.jpg',
  '/work/projects/project-01/item-019.webp',
  '/work/projects/project-01/item-020.jpg',
  '/work/projects/project-01/item-020.webp',
  '/work/projects/project-01/item-021.jpg',
  '/work/projects/project-01/duo-1.webp',
];

const project2DetailImages = [
  '/work/projects/project-02/board-3.png',
  '/work/projects/project-02/board-4.png',
  '/work/projects/project-02/board-5.png',
  '/work/projects/project-02/board-6.png',
  '/work/projects/project-02/board-7.png',
];

const project3DetailImages = [
  '/work/projects/project-03/board-8.png',
  '/work/projects/project-03/board-9.png',
  '/work/projects/project-03/board-10.png',
  '/work/projects/project-03/board-11.png',
  '/work/projects/project-03/board-12.png',
  '/work/projects/project-03/board-13.png',
  '/work/projects/project-03/board-14.png',
  '/work/projects/project-03/board-15.png',
  '/work/projects/project-03/board-16.png',
  '/work/projects/project-03/board-17.png',
  '/work/projects/project-03/board-18.png',
];

const project4DetailImages = [
  '/work/projects/project-04/board-30.png',
  '/work/projects/project-04/board-31.png',
  '/work/projects/project-04/board-23.jpg',
  '/work/projects/project-04/board-24.jpg',
  '/work/projects/project-04/board-25.jpg',
  '/work/projects/project-04/board-26.jpg',
  '/work/projects/project-04/board-27.jpg',
  '/work/projects/project-04/board-28.jpg',
  '/work/projects/project-04/board-30-extra.jpg',
  '/work/projects/project-04/board-31-extra.jpg',
];

const project5DetailImages = [
  '/work/projects/project-05/board-19.png',
  '/work/projects/project-05/board-20.png',
  '/work/projects/project-05/board-21.png',
];

const project6DetailImages = [
  '/work/projects/project-06/dog-1.png',
  '/work/projects/project-06/dog-2.png',
  '/work/projects/project-06/dog-3.png',
  '/work/projects/project-06/dog-4.png',
  '/work/projects/project-06/dog-5.png',
  '/work/projects/project-06/dog-6.webp',
  '/work/projects/project-06/dog-7.webp',
  '/work/projects/project-06/dog-8.webp',
  '/work/projects/project-06/dog-9.webp',
  '/work/projects/project-06/dog-10.webp',
  '/work/projects/project-06/dog-11.webp',
  '/work/projects/project-06/dog-12.webp',
  '/work/projects/project-06/dog-13.webp',
  '/work/projects/project-06/dog-14.webp',
  '/work/projects/project-06/dog-15.webp',
  '/work/projects/project-06/dog-16.webp',
  '/work/projects/project-06/dog-17.webp',
  '/work/projects/project-06/dog-18.webp',
  '/work/projects/project-06/dog-19.webp',
  '/work/projects/project-06/dog-20.webp',
  '/work/projects/project-06/dog-21.png',
  '/work/projects/project-06/dog-22.png',
  '/work/projects/project-06/dog-23.png',
  '/work/projects/project-06/dog-24.png',
  '/work/projects/project-06/dog-25.webp',
  '/work/projects/project-06/dog-26.webp',
];

const project7DetailImages = [
  '/work/projects/project-07/gift-002.png',
  '/work/projects/project-07/gift-003.jpg',
  '/work/projects/project-07/gift-004.webp',
  '/work/projects/project-07/gift-009.webp',
  '/work/projects/project-07/gift-extra-1.webp',
  '/work/projects/project-07/gift-extra-2.webp',
  '/work/projects/project-07/gift-extra-3.webp',
  '/work/projects/project-07/gift-extra-4.webp',
  '/work/projects/project-07/gift-010.png',
  '/work/projects/project-07/gift-011.webp',
];

type ProjectDetailMedia = { kind: 'video'; src: string } | { kind: 'image'; src: string };

// 汽车 3D：除封面外全部素材按文件数字序号排列（01.mp4 作为详情头图视频，不重复列入）。
const project8DetailMedia: ProjectDetailMedia[] = [
  { kind: 'video', src: localAsset('work/projects/project-08/02-1.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/02.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/03.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/04.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/05.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/06.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/07.mp4') },
  { kind: 'video', src: localAsset('work/projects/project-08/08.mp4') },
  { kind: 'image', src: '/work/projects/project-08/che-00.png' },
  { kind: 'image', src: '/work/projects/project-08/che-02.png' },
  { kind: 'image', src: '/work/projects/project-08/che-03.png' },
  { kind: 'image', src: '/work/projects/project-08/che-05.png' },
  { kind: 'image', src: '/work/projects/project-08/che-06.png' },
  { kind: 'video', src: localAsset('work/projects/project-08/co-driver.mp4') },
];

const projects = [
  {
    title: '基金网站-个人开发项目',
    tag: 'AI辅助',
    category: 'AI',
    year: '2026',
    image: homeAsset('gallery/project9-cover-640.webp'),
    hasVideo: true,
    desc: '基金投资工具网站的个人开发项目，从界面设计、交互流程到前端实现独立完成。',
    video: cdnAsset(localAsset('work/projects/project-09/fund-site.mp4')),
    docsEmbed: fundDocsHtml,
    detailImages: [],
  },
  {
    title: '多多视频-直播礼物',
    tag: '3D动效',
    category: '3D Motion',
    year: '2024',
    image: homeAsset('gallery/reference-project1-640.webp'),
    hoverGif: homeAsset('hover-motion/board-28.gif'),
    hasVideo: true,
    desc: '春节直播礼物 3D 动态设计，围绕开播引导、付费人数和 ARPPU 指标建立高冲击视觉表达。',
    video: cosAsset('portfolio/project1-detail/gift-collection.mp4'),
    detailImages: project1DetailImages,
  },
  {
    title: 'UI动效规范提炼',
    tag: 'UI动效',
    category: 'UI Motion',
    year: '2024',
    image: homeAsset('gallery/project2-cover-640.webp'),
    hoverGif: homeAsset('hover-motion/ui_motion_2.gif'),
    hasVideo: true,
    desc: '提炼弹窗、toast、退场、活动按钮等可复用动效参数，建立面向落地和性能的 UI 动效规范。',
    video: cosAsset('portfolio/project2-detail/ui-motion.mp4'),
    detailImages: project2DetailImages,
  },
  {
    title: 'TEMU-裂变增长UI',
    tag: '增长UI',
    category: 'UI',
    year: '2026',
    image: homeAsset('gallery/project3-cover-640.webp'),
    desc: '针对海外裂变增长链路设计 UI 体验，覆盖入口吸引、利益对比、任务反馈与转化路径。',
    detailImages: project3DetailImages,
  },
  {
    title: '视觉类-H5/头图',
    tag: '视觉',
    category: 'Visual',
    year: '2026',
    image: homeAsset('gallery/project4-cover-640.webp'),
    desc: '运营视觉、H5 与头图模板系统，强化信息层级、行动引导和多场景视觉一致性。',
    detailImages: project4DetailImages,
  },
  {
    title: 'AI辅助项目',
    tag: 'AI辅助',
    category: 'AI',
    year: '2026',
    image: homeAsset('gallery/project5-cover-640.webp'),
    desc: '将 AI 融入创意探索、视觉生成、文案与动效流程，提升概念到交付的整体效率。',
    detailImages: project5DetailImages,
  },
  {
    title: '多多视频-养狗小游戏',
    tag: '3D动效',
    category: '3D Motion',
    year: '2021',
    image: homeAsset('gallery/project6-cover-640.webp'),
    hoverGif: homeAsset('hover-motion/ui_motion_6.gif'),
    hasVideo: true,
    desc: '围绕直播互动与轻量养成玩法设计的 3D 小游戏视觉，覆盖角色资产、动效反馈、状态演示与玩法包装。',
    video: cosAsset('portfolio/project6-detail/dog-demo.mp4'),
    detailImages: project6DetailImages,
  },
  {
    title: '喜马拉雅 -直播礼物',
    tag: '3D动效',
    category: '3D Motion',
    year: '2020',
    image: homeAsset('gallery/project7-cover-640.webp'),
    hoverGif: homeAsset('hover-motion/gift-extra-2.gif'),
    hasVideo: true,
    desc: '面向直播场景的礼物动效与视觉包装项目，强调礼物识别度、播放节奏和送礼瞬间的情绪价值。',
    video: cosAsset('portfolio/project7-detail/live-gift-2020.mp4'),
    detailImages: project7DetailImages,
  },
  {
    title: '汽车 3D',
    tag: '3D动效',
    category: '3D Motion',
    year: '2026',
    image: homeAsset('gallery/project8-cover-640.webp'),
    hoverGif: homeAsset('hover-motion/che-gravel.webp'),
    hasVideo: true,
    desc: '汽车 3D 视觉与动效设计，覆盖整车渲染、多场景镜头动画与细节质感展示。',
    video: cdnAsset(localAsset('work/projects/project-08/01.mp4')),
    detailMedia: project8DetailMedia,
  },
];

// 主页右侧大屏展示（左文案 + 右预览动图播放器）：顺序由 heroShowcaseOrder 决定，
// 大屏播放各项目的预览动图（hoverGif）；基金网站没有动图，用视频前 3s 截取的动图兜底。
// 点大屏进项目详情。
// 精选项目轮播顺序（首页右侧大屏）：UI动效规范提炼 → 多多视频直播礼物 → 基金网站 → 喜马拉雅 → 汽车3D → 养狗小游戏。
const heroShowcaseOrder = [2, 1, 0, 7, 8, 6];
const fundHeroPreview = homeAsset('hover-motion/fund-site-preview.gif');

// MOTION ARCHIVE 素材与素材墙共用同一份文件：local-assets 下的视频/海报构建时随 dist
// 1:1 镜像到 COS（dist/local-assets/motion-archive/），本地开发与线上同路径同字节。
const archiveAsset = (file: string) => cdnAsset(`/local-assets/motion-archive/${file}`);

type HeroShowcaseEntry =
  | { kind: 'project'; projectIndex: number; project: (typeof projects)[number]; title: string; media: string; poster: string }
  | { kind: 'archive'; title: string; video: string; poster: string };

const heroShowcase: HeroShowcaseEntry[] = [
  ...heroShowcaseOrder.map((showcaseProjectIndex): HeroShowcaseEntry => {
    const project = projects[showcaseProjectIndex];
    // 大屏媒体优先用 hoverGif；无动图但有视频的项目（基金网站）用视频截取的预览动图。
    const media = 'hoverGif' in project && project.hoverGif ? project.hoverGif : fundHeroPreview;
    return { kind: 'project', projectIndex: showcaseProjectIndex, project, title: project.title, media, poster: project.image };
  }),
  // 第 7–9 位：MOTION ARCHIVE 的三个赛事视频，点击定位到该区块而非项目详情。
  { kind: 'archive', title: '报名界面待机', video: archiveAsset('报名界面待机.mp4'), poster: archiveAsset('报名界面待机.jpg') },
  { kind: 'archive', title: '红魔手机', video: archiveAsset('镜头1.mp4'), poster: archiveAsset('镜头1.jpg') },
  { kind: 'archive', title: '赛事转场动画', video: archiveAsset('赛事转场动画.mp4'), poster: archiveAsset('赛事转场动画.jpg') },
];


const heroGalleryItems = projects.map((project, projectIndex) => ({
  image: project.image,
  text: project.title,
  // Art Gallery 常驻动效与项目卡 hoverGif 同源；同 URL 还共享组件内的加载缓存。
  hoverGif: 'hoverGif' in project ? project.hoverGif : undefined,
  projectIndex,
}));

// 详情画廊统一取媒体列表：project-08 用 detailMedia（视频/图片混排），其余项目由 detailImages 派生。
const getDetailMedia = (project: (typeof projects)[number]): ProjectDetailMedia[] => {
  if ('detailMedia' in project && project.detailMedia) return project.detailMedia;
  return project.detailImages.map((src) => ({ kind: 'image' as const, src }));
};


const strengths = [
  {
    icon: LayoutGrid,
    title: '产品 UI 与体验设计',
    body: '具备 APP 产品 UI 设计经验，能够梳理业务流程与交互链路，完成界面设计、功能体验优化及组件规范建设，推动设计方案高效落地。',
  },
  {
    icon: Sparkles,
    title: '产品动效与规范沉淀',
    body: '熟悉产品基建动效、功能引导及运营活动动效，能够结合交互逻辑制定动效方案，通过组件化与规范化设计提升体验一致性和研发落地效率。',
  },
  {
    icon: Workflow,
    title: '增长业务与视觉设计',
    body: '参与多多视频及 TEMU 海外增长项目，熟悉裂变拉新、邀请分享等业务场景，能够结合业务目标完成 UI 视觉、交互流程及动效设计，兼顾用户体验与转化效果。',
  },
  {
    icon: Box,
    title: '3D 视觉与 AI 创新实践',
    body: '拥有 5 年 3D 直播礼物动画经验，熟练掌握 C4D、AE 工作流；同时运用 AI 创作与 AI Coding，独立完成网站及小程序设计开发，实现从创意到上线的完整实践。',
  },
];

const motionItems: MotionItem[] = [];

const experience = [
  { company: '拼多多', role: 'UI 视觉设计', time: '2024.02–2026.05' },
  { company: '拼多多', role: '资深 3D 动效设计师', time: '2021.04–2024.02' },
  { company: '喜马拉雅', role: '高级 3D 动效设计师', time: '2020.08–2021.04' },
  { company: '白兔网络', role: '3D 动效设计师', time: '2018.11–2020.08' },
  { company: '清明和暖文化', role: 'MG 动画设计师', time: '2017.06–2018.05' },
];

const workCategories = [
  { id: 'All', label: '全部', icon: LayoutGrid },
  { id: 'UI Motion', label: 'UI动效', icon: Layers3 },
  { id: 'UI', label: '增长UI', icon: Monitor },
  { id: '3D Motion', label: '3D动效', icon: Box },
  { id: 'Visual', label: '视觉', icon: Cpu },
  { id: 'AI', label: 'AI辅助', icon: Sparkles },
] as const;

type WorkCategoryId = (typeof workCategories)[number]['id'];

// JellyRadio takes rendered nodes rather than component types, so the icons are
// instantiated once at module scope instead of on every render of the filter row.
// The category list stays the single source of truth for both.
const workFilterItems = workCategories.map((category) => ({
  value: category.id as string,
  label: category.label,
  icon: <category.icon size={16} strokeWidth={2} />,
}));

const HERO_GALLERY_BEND = 1;
const HERO_GALLERY_BORDER_RADIUS = 0.05;
const HERO_GALLERY_SCROLL_SPEED = 2.6;
const HERO_GALLERY_SCROLL_EASE = 0.04;
const HERO_GALLERY_AUTO_SPEED = 0.018;

export default function App() {
  const [activeWorkCategory, setActiveWorkCategory] = useState<(typeof workCategories)[number]['id']>('All');
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);
  const [activeContact, setActiveContact] = useState<'email' | 'phone' | 'zcool' | 'wechat' | null>(null);
  const [heroSlide, setHeroSlide] = useState(0);
  // 过滤 tab 响应式尺寸：移动端用 sm 档（28px 高 / 12px 字号），桌面保持 lg
  const [compactFilter, setCompactFilter] = useState(() => window.matchMedia('(max-width: 599px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 599px)');
    const onChange = (e: MediaQueryListEvent) => setCompactFilter(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const gotoHeroSlide = (delta: number) => {
    setHeroSlide((current) => (current + delta + heroShowcase.length) % heroShowcase.length);
  };

  // 大屏卡片无操作时自动轮播：每次 slide 变化（含手动切换）重置 6s 计时
  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % heroShowcase.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlide]);

  // 移动端缩略图条只显示 4.5 个：slide 推进时平滑左滑，让当前项始终可见。
  // 桌面端九个全部可见、无溢出，scrollTo 不会产生位移。
  useEffect(() => {
    const wrap = heroThumbsRef.current;
    const active = wrap?.children[heroSlide] as HTMLElement | undefined;
    const first = wrap?.children[0] as HTMLElement | undefined;
    if (!wrap || !active || !first) return;
    wrap.scrollTo({ left: active.offsetLeft - first.offsetLeft, behavior: 'smooth' });
  }, [heroSlide]);

  const heroEntry = heroShowcase[heroSlide];

  const footerWechatRef = useRef<HTMLDivElement>(null);
  const workFilterRowRef = useRef<HTMLDivElement>(null);
  const heroGalleryRef = useRef<HTMLDivElement>(null);
  const heroThumbsRef = useRef<HTMLDivElement>(null);
  const heroGalleryCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroGalleryMotionRef = useRef({ current: 0, target: 0, raf: 0, lastTime: 0 });
  const heroGalleryDragRef = useRef({
    isDown: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    didDrag: false,
    startProjectIndex: -1,
    isScrolling: undefined as boolean | undefined,
  });

  // 项目区网格：TEMU-裂变增长UI 固定置顶（仅影响项目列表排序，不动首页精选轮播/画廊）
  const workPinnedFirst = 'TEMU-裂变增长UI';
  const sourceProjects = activeWorkCategory === 'All'
    ? projects
    : projects.filter((project) => project.category === activeWorkCategory);
  const pinnedProject = sourceProjects.find((project) => project.title === workPinnedFirst);
  const filteredProjects = pinnedProject
    ? [pinnedProject, ...sourceProjects.filter((project) => project !== pinnedProject)]
    : sourceProjects;

  useEffect(() => {
    const contactImage = new Image();
    contactImage.src = optimizedImageSrc('/contact/contact-wechat.jpg');
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!media.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const movePointerLight = (event: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`);
        document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`);
        frame = 0;
      });
    };

    window.addEventListener('pointermove', movePointerLight, { passive: true });
    return () => {
      window.removeEventListener('pointermove', movePointerLight);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedProject ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProject]);

  useEffect(() => {
    const track = heroGalleryRef.current;
    if (!track) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      const card = (e.target as Element | null)?.closest<HTMLDivElement>('.hero-gallery-card');
      const projectIndex = Number(card?.dataset.projectIndex);

      heroGalleryDragRef.current = {
        isDown: true,
        startX: touch.clientX,
        startY: touch.clientY,
        scrollLeft: heroGalleryMotionRef.current.target,
        didDrag: false,
        startProjectIndex: Number.isInteger(projectIndex) ? projectIndex : -1,
        isScrolling: undefined,
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      const drag = heroGalleryDragRef.current;
      if (!drag.isDown) return;

      const touch = e.touches[0];
      const diffX = touch.clientX - drag.startX;
      const diffY = touch.clientY - drag.startY;

      if (drag.isScrolling === undefined) {
        if (Math.abs(diffX) > Math.abs(diffY)) {
          drag.isScrolling = false;
        } else {
          drag.isScrolling = true;
        }
      }

      if (drag.isScrolling === false) {
        if (e.cancelable) {
          e.preventDefault();
        }
        if (Math.abs(diffX) > 4) {
          drag.didDrag = true;
        }
        heroGalleryMotionRef.current.target = drag.scrollLeft - diffX * HERO_GALLERY_SCROLL_SPEED;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const drag = heroGalleryDragRef.current;
      if (!drag.isDown) return;

      if (!drag.didDrag && drag.isScrolling !== true) {
        const projectIndex = drag.startProjectIndex;
        if (projectIndex >= 0 && projects[projectIndex]) {
          setSelectedProject(projects[projectIndex]);
        }
      }
      drag.isDown = false;
    };

    track.addEventListener('touchstart', handleTouchStart, { passive: true });
    track.addEventListener('touchmove', handleTouchMove, { passive: false });
    track.addEventListener('touchend', handleTouchEnd, { passive: true });
    track.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      track.removeEventListener('touchstart', handleTouchStart);
      track.removeEventListener('touchmove', handleTouchMove);
      track.removeEventListener('touchend', handleTouchEnd);
      track.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', mobileMenuOpen);
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!footerWechatRef.current?.contains(target)) {
        setWechatOpen(false);
        setActiveContact(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(
      '.section-head, .portrait-panel, .about-content, .stat-card, .timeline-item, .work-filter-row, .project-card, .strength-card, .gallery-showcase-head, .hero-gallery, .finale-actions > *, .footer-line',
      ),
    );

    // Stagger is resolved per reveal group instead of from one document-wide
    // counter: items are bucketed by parent + offsetTop, so every row starts at
    // 0 and cascades left-to-right. A global index made the first card of a
    // section inherit an arbitrary delay from unrelated elements above it.
    const rowCursors = new Map<Element, Map<number, number>>();

    elements.forEach((element) => {
      // Already-numbered elements keep their slot: renumbering changes
      // --reveal-index, which feeds animation-delay, and a larger delay can push a
      // finished animation back into its pre-delay phase (`backwards` fill), which
      // paints as a replayed entrance.
      if (element.hasAttribute('data-reveal')) return;

      const parent = element.parentElement ?? document.body;
      const row = element.offsetTop;
      const cursors = rowCursors.get(parent) ?? new Map<number, number>();
      rowCursors.set(parent, cursors);
      const column = cursors.get(row) ?? 0;
      cursors.set(row, column + 1);

      // Reveal state lives on data attributes, never on `class`. React owns the
      // class attribute of any element whose className is dynamic (the work filter
      // tiles), and writing it replaces the whole attribute — including classes
      // added imperatively here. The previously selected tile then lost
      // .scroll-reveal/.is-visible on every filter change and replayed its full
      // 46px entrance, so picking a new tab animated the old one as well.
      element.setAttribute('data-reveal', '');
      element.style.setProperty('--reveal-index', `${Math.min(column, 5)}`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', '');
            observer.unobserve(entry.target);
          }
        });
      },
      // threshold lowered from 0.12 to 0: tall blocks (.about-content, .section-head)
      // could sit partially visible without ever reaching 12% of their own height,
      // which left them blank until almost fully on screen. The -10% bottom margin
      // now drives the trigger point for every element regardless of its height.
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));

    // Mount-only. This used to re-run on every filter change as a repair pass for
    // the classes React had wiped; with the state on data attributes nothing is
    // wiped, and re-scanning the DOM mid-interaction only re-triggered entrances.
    // Cards mounted later (a new filter result) take their entrance from their own
    // Motion initial/whileInView, which is the snappier timing a state change wants.
    return () => observer.disconnect();
  }, []);

  // Fold a vertical wheel into the filter row's horizontal scroll. The row hides its
  // scrollbar by design, which left it reachable by touch only: with a mouse — desktop,
  // or a phone-width window — the categories past the fold could not be reached at all,
  // so the row read as "cut off and it won't move". The gesture is claimed only while
  // the row can still travel that way, so at either end the page scrolls on as usual
  // instead of the wheel being trapped.
  useEffect(() => {
    const row = workFilterRowRef.current;
    if (!row) return;

    const handleWheel = (event: WheelEvent) => {
      // A trackpad's own horizontal gesture already goes where it should; leave it be.
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

      const max = row.scrollWidth - row.clientWidth;
      if (max <= 1) return;

      // Firefox reports lines and pages rather than pixels.
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? row.clientWidth : 1;
      const next = row.scrollLeft + event.deltaY * unit;
      if (next < 0 || next > max) return;

      event.preventDefault();
      row.scrollLeft = next;
    };

    row.addEventListener('wheel', handleWheel, { passive: false });
    return () => row.removeEventListener('wheel', handleWheel);
  }, []);

  useEffect(() => {
    const track = heroGalleryRef.current;
    if (!track) return;

    const motionState = heroGalleryMotionRef.current;
    motionState.current = 0;
    motionState.target = 0;

    const updateCards = () => {
      const gallery = heroGalleryRef.current;
      if (!gallery) return;
      const rect = gallery.getBoundingClientRect();
      const centerX = rect.width / 2;
      const firstCard = heroGalleryCardRefs.current.find(Boolean);
      const cardWidth = firstCard?.offsetWidth ?? 360;
      const styles = window.getComputedStyle(gallery);
      const gap = Number.parseFloat(styles.getPropertyValue('--gallery-gap')) || 44;
      const step = cardWidth + gap;
      const totalWidth = step * heroGalleryItems.length;
      const cardRadius = Math.round(rect.width * HERO_GALLERY_BORDER_RADIUS);

      heroGalleryCardRefs.current.forEach((card, index) => {
        if (!card) return;
        let x = index * step - motionState.current;
        x = ((x + totalWidth / 2) % totalWidth + totalWidth) % totalWidth - totalWidth / 2;
        const distance = (x / rect.width) * 2.15;
        const clamped = Math.max(-1.15, Math.min(1.15, distance));
        const abs = Math.abs(clamped);
        const rotation = 0;
        const arcDepth = rect.width < 700 ? 74 : 160;
        const y = Math.pow(clamped, 2) * arcDepth * HERO_GALLERY_BEND;
        const scale = 1 - Math.min(0.065, abs * 0.045);
        const fadeStart = 0.62;
        const fadeEnd = 1.18;
        const fadeProgress = Math.max(0, Math.min(1, (abs - fadeStart) / (fadeEnd - fadeStart)));
        const opacity = 1 - fadeProgress * 0.72;
        card.style.setProperty('--gallery-x', `${centerX + x - cardWidth / 2}px`);
        card.style.setProperty('--gallery-rotate', `${rotation}deg`);
        card.style.setProperty('--gallery-y', `${y}px`);
        card.style.setProperty('--gallery-scale', `${scale}`);
        card.style.setProperty('--gallery-radius', `${Math.max(16, Math.min(28, cardRadius))}px`);
        card.style.setProperty('--gallery-opacity', `${opacity}`);
        card.style.zIndex = `${Math.round((1.25 - abs) * 100)}`;
      });
    };

    const tick = (time: number) => {
      const gallery = heroGalleryRef.current;
      if (!gallery) return;
      const state = heroGalleryMotionRef.current;
      const delta = state.lastTime ? Math.min(time - state.lastTime, 48) : 16;
      state.lastTime = time;
      if (!heroGalleryDragRef.current.isDown) {
        state.target += delta * HERO_GALLERY_AUTO_SPEED;
      }
      state.current += (state.target - state.current) * HERO_GALLERY_SCROLL_EASE;
      if (Math.abs(state.target - state.current) < 0.1) {
        state.current = state.target;
      }
      updateCards();
      state.raf = window.requestAnimationFrame(tick);
    };

    updateCards();
    motionState.raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(heroGalleryMotionRef.current.raf);
    };
  }, []);

  const handleHeroGalleryPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = heroGalleryRef.current;
    if (!track || event.button !== 0) return;
    const card = (event.target as Element | null)?.closest<HTMLDivElement>('.hero-gallery-card');
    const projectIndex = Number(card?.dataset.projectIndex);
    heroGalleryDragRef.current = {
      isDown: true,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: heroGalleryMotionRef.current.target,
      didDrag: false,
      startProjectIndex: Number.isInteger(projectIndex) ? projectIndex : -1,
      isScrolling: undefined,
    };
    track.setPointerCapture(event.pointerId);
  };

  const handleHeroGalleryPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = heroGalleryRef.current;
    const drag = heroGalleryDragRef.current;
    if (!track || !drag.isDown) return;
    event.preventDefault();
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 6) drag.didDrag = true;
    heroGalleryMotionRef.current.target = drag.scrollLeft - distance * HERO_GALLERY_SCROLL_SPEED;
  };

  const handleHeroGalleryPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = heroGalleryRef.current;
    const drag = heroGalleryDragRef.current;
    if (!drag.isDown) return;
    if (!drag.didDrag) {
      const projectIndex = drag.startProjectIndex;
      if (projectIndex >= 0 && projects[projectIndex]) {
        setSelectedProject(projects[projectIndex]);
      }
    }
    heroGalleryDragRef.current.isDown = false;
    if (track?.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
  };

  const handleHeroGalleryPointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = heroGalleryRef.current;
    heroGalleryDragRef.current.isDown = false;
    if (track?.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
  };

  const handleHeroGalleryWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    const track = heroGalleryRef.current;
    if (!track) return;
    const nextTarget = heroGalleryMotionRef.current.target + event.deltaY * HERO_GALLERY_SCROLL_SPEED * 0.45;
    heroGalleryMotionRef.current.target = nextTarget;
  };

  const handleBorderGlowMove = (event: React.PointerEvent<HTMLElement>) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
    card.style.setProperty('--glow-opacity', '1');
  };

  const handleBorderGlowLeave = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--glow-opacity', '0');
  };

  return (
    <main className="site-shell font-geist">
      <Grainient className="site-grainient" color1="#451a0c" color2="#151a31" color3="#0f2659" />
      <nav className="nav">
        <div className="nav-left">
          <a className="brand" href="#top" aria-label="返回首页">
            DO STUDIO
          </a>
          <div className="nav-links">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
        </div>
        <a className="nav-contact desktop-talk" href="#contact">
          联系我
        </a>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <Menu className="menu-icon" size={22} aria-hidden="true" />
          <X className="close-icon" size={22} aria-hidden="true" />
        </button>
      </nav>

      <div className={`mobile-menu${mobileMenuOpen ? ' is-open' : ''}`} aria-hidden={!mobileMenuOpen}>
        <div className="mobile-menu-inner">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <a className="mobile-talk" href="#contact" onClick={() => setMobileMenuOpen(false)}>
            联系方式
          </a>
        </div>
      </div>

      <section className="hero" id="top">
        <div className="hero-inner hero-split">
          <div className="hero-copy">
            <div className="hero-top">
              <h1 aria-label="ZHAO WEIDONG PORTFOLIO">
                <span>ZHAO</span>
                <span>WEIDONG</span>
                <span>PORTFOLIO</span>
              </h1>
            </div>
            <div className="hero-bottom-copy">
              <h2 className="hero-title">资深 UI / 动效设计师</h2>
              <p className="hero-subtitle-en">SENIOR UI &amp; MOTION DESIGNER</p>
              <p className="hero-intro">
                8 年互联网设计经验，曾任职拼多多、喜马拉雅。擅长产品 UI 设计、交互流程与业务链路梳理，以及组件化和设计规范建设。深耕产品动效与 3D 视觉，拥有增长项目经验，并持续探索 AI 创作与 AI Coding。
              </p>
              <ul className="hero-tags" aria-label="专业方向">
                <li>产品 UI</li>
                <li>产品动效</li>
                <li>3D 视觉</li>
                <li>增长设计</li>
                <li>AI 创作</li>
              </ul>
              <BorderGlow
                className="hero-explore-glow"
                edgeSensitivity={30}
                glowColor="250 80 80"
                backgroundColor="#0d0e11"
                borderRadius={8}
                glowRadius={40}
                glowIntensity={1.8}
                coneSpread={25}
                animated={true}
                colors={['#9bc8c6', '#2076ff', '#ff501d']}
              >
                <a className="hero-explore" href="#work">
                  查看精选项目
                  <ArrowRight size={16} />
                </a>
              </BorderGlow>
            </div>
          </div>
          <div className="hero-showcase">
            <button
              type="button"
              className="hero-showcase-stage"
              onClick={() => {
                if (heroEntry.kind === 'archive') {
                  document.getElementById('motion-wall')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setSelectedProject(heroEntry.project);
                }
              }}
              aria-label={
                heroEntry.kind === 'archive'
                  ? `查看 MOTION ARCHIVE：${heroEntry.title}`
                  : `查看项目详情：${heroEntry.title}`
              }
            >
              {heroEntry.kind === 'archive' ? (
                <video
                  key={heroEntry.video}
                  src={heroEntry.video}
                  poster={heroEntry.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  key={heroEntry.media}
                  src={optimizedImageSrc(heroEntry.media)}
                  alt={heroEntry.title}
                  draggable={false}
                  decoding="async"
                />
              )}
            </button>
            <div className="hero-showcase-bar">
              <div className="hero-showcase-caption">
                <span className="hero-showcase-count">
                  精选项目 {String(heroSlide + 1).padStart(2, '0')} / {String(heroShowcase.length).padStart(2, '0')}
                </span>
                <strong className="hero-showcase-title">{heroEntry.title}</strong>
              </div>
              <div className="hero-showcase-controls">
                <button type="button" aria-label="上一个" onClick={() => gotoHeroSlide(-1)}>
                  <ArrowLeft size={18} />
                </button>
                <button type="button" aria-label="下一个" onClick={() => gotoHeroSlide(1)}>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <div className="hero-showcase-thumbs" ref={heroThumbsRef} aria-label="精选项目视频缩略图">
              {heroShowcase.map((showcaseItem, showcaseIndex) => (
                <button
                  key={showcaseItem.title}
                  type="button"
                  className={`hero-showcase-thumb${showcaseIndex === heroSlide ? ' is-active' : ''}`}
                  onClick={() => setHeroSlide(showcaseIndex)}
                  aria-label={showcaseItem.title}
                >
                  <img
                    src={showcaseItem.kind === 'archive' ? showcaseItem.poster : optimizedImageSrc(showcaseItem.poster)}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="gallery-showcase" aria-label="精选项目画廊">
        <div className="gallery-showcase-inner">
          <div className="gallery-showcase-head">
            <p className="eyebrow">Art Gallery</p>
            <p className="gallery-showcase-note">UI动效与直播项目有动态视频展示</p>
          </div>
          <div className="hero-gallery">
            <div
              className="hero-gallery-track"
              ref={heroGalleryRef}
              aria-label="精选项目预览"
              onPointerDown={handleHeroGalleryPointerDown}
              onPointerMove={handleHeroGalleryPointerMove}
              onPointerUp={handleHeroGalleryPointerUp}
              onPointerCancel={handleHeroGalleryPointerCancel}
              onPointerLeave={handleHeroGalleryPointerCancel}
              onWheel={handleHeroGalleryWheel}
            >
              {heroGalleryItems.map((item, galleryIndex) => {
                const index = Number(item.projectIndex);
                const proj = Number.isInteger(index) ? projects[index] : undefined;
                return (
                  <div
                    className="hero-gallery-card"
                    key={`${item.text}-${index}`}
                    ref={(node) => { heroGalleryCardRefs.current[galleryIndex] = node; }}
                    data-project-index={index}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return;
                      event.preventDefault();
                      if (Number.isInteger(index) && projects[index]) setSelectedProject(projects[index]);
                    }}
                  >
                    <img src={optimizedImageSrc(item.image)} srcSet={optimizedImageSrcSet(item.image)} sizes="(max-width: 720px) 100vw, 50vw" alt={item.text} draggable={false} loading="lazy" decoding="async" />
                    {item.hoverGif ? (
                      <ViewportAutoMedia
                        type="image"
                        src={item.hoverGif}
                        alt=""
                        className="hero-gallery-gif"
                        imgProps={{
                          decoding: 'async',
                          draggable: false,
                          'aria-hidden': true,
                          style: {
                            width: '100%',
                            height: '100%',
                            display: 'block',
                            objectFit: 'cover',
                            objectPosition: 'center',
                            background: 'transparent',
                          },
                        }}
                      />
                    ) : null}
                    <span>{item.text}</span>
                    {proj ? (
                      <span className="gallery-card-meta">
                        {proj.tag} · {proj.year}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="section-grid">
          <div className="portrait-tilt-shell portrait-panel">
            <TiltedPortraitCard className="portrait-photo-layer" rotateAmplitude={6} scaleOnHover={1.01} perspective={900}>
              <div className="portrait-photo">
                <img
                  src={homeAsset('about-avatar/about-avatar-1280.webp')}
                  srcSet={`${homeAsset('about-avatar/about-avatar-640.webp')} 640w, ${homeAsset('about-avatar/about-avatar-1280.webp')} 1280w`}
                  sizes="(max-width: 900px) 100vw, 50vw"
                  alt="Zhao Weidong"
                  width="900"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (!image.dataset.fallback) {
                      image.dataset.fallback = 'true';
                      image.src = homeAsset('about-avatar/about-avatar-640.webp');
                      image.removeAttribute('srcset');
                    }
                  }}
                />
              </div>
            </TiltedPortraitCard>
            <div className="portrait-text-layer">
              <strong data-text="ZHAO WEIDONG">ZHAO WEIDONG</strong>
              <small data-text="Shanghai">Shanghai</small>
            </div>
          </div>

          <div className="about-content">
            <p className="eyebrow">About Experience</p>
            <h2>8 年互联网设计经验，专注产品动效与 3D 视觉设计。</h2>
            <p className="lead">
              从 MG 动画、3D 直播礼物到互联网产品动效、UI 视觉与增长设计，具备从创意构思、视觉制作到规范沉淀和项目落地的完整经验。
            </p>
            <p className="lead">
              曾任职拼多多、喜马拉雅，参与直播业务、产品体验及海外增长项目，拥有 3–5 人团队协作与管理经验，推动直播业务营收多倍增长。同时持续探索 AI 创作与 AI Coding，将设计能力延伸至网站和产品实践。
            </p>

            <div className="contact-strip">
              <span><MapPin size={16} />上海市长宁区</span>
              <a href="tel:17766053112"><Phone size={16} />17766053112</a>
              <a href="mailto:825324414@qq.com"><Mail size={16} />825324414@qq.com</a>
            </div>

            <div className="stats-grid">
              {stats.map((stat) => (
                <div className="stat-card" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="timeline">
              {experience.map((item) => (
                <div className="timeline-item" key={`${item.company}-${item.time}`}>
                  <span className="timeline-marker">
                    <CircleDot size={15} />
                  </span>
                  <div className="timeline-copy">
                    <time>{item.time}</time>
                    <strong>{item.company}</strong>
                    <span>{item.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section work-showcase" id="work">
        <p className="eyebrow">精选作品</p>
        {/* JellyRadio owns selection, roving tabindex and arrow keys, so the buttons
            it renders replace the hand-rolled tiles entirely. Colors are mapped onto
            the site palette: paper-white chosen chip with a near-black label (what
            .work-filter-card.is-active used) and the 62% secondary text tone for the
            rest, which clears AA where the old 42% tiles did not. */}
        {/* The ref exists for the wheel mapping below: see the effect that folds a
            vertical wheel into this row's horizontal scroll. */}
        <div className="work-filter-row" ref={workFilterRowRef}>
          <JellyRadio
            ariaLabel="作品分类筛选"
            className="work-filter-jelly"
            items={workFilterItems}
            value={activeWorkCategory}
            onChange={(next: string) => setActiveWorkCategory(next as WorkCategoryId)}
            chipColor="rgba(244, 242, 237, 0.05)"
            activeColor="#f4f2ed"
            textColor="rgba(244, 242, 237, 0.62)"
            activeTextColor="#050607"
            size={compactFilter ? 'sm' : 'lg'}
            gap={compactFilter ? 8 : 12}
            radius={compactFilter ? 14 : 22}
            swell={0.3}
            barge={6}
            shrink={0.05}
            jelly={1}
            bounce={0.3}
            stagger={26}
            stiffness={600}
          />
        </div>

        <div className="work-list-meta">
          <span>筛选条件: {workCategories.find((category) => category.id === activeWorkCategory)?.label}</span>
          <span>显示 {filteredProjects.length} 个项目</span>
        </div>

        <motion.div className="project-grid">
          {filteredProjects.map((project, index) => (
            <motion.article
              className="project-card"
              key={project.title}
              role="button"
              tabIndex={0}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.32,
                ease: [0.22, 1, 0.36, 1],
                delay: index * 0.018,
              }}
              onClick={() => setSelectedProject(project)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedProject(project);
                }
              }}
            >
              <div className="project-plate">
              <div className="project-image">
                <img src={optimizedImageSrc(project.image)} srcSet={optimizedImageSrcSet(project.image)} sizes="(max-width: 720px) 100vw, 33vw" alt={project.title} width="1200" height="800" loading="lazy" decoding="async" />
                {project.hasVideo ? (
                  <span className="project-play-badge" aria-label="视频项目">
                    <svg className="project-play-icon" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M17 13.5c0-2.15 2.37-3.45 4.18-2.28l15.1 9.65a3.72 3.72 0 0 1 0 6.26l-15.1 9.65C19.37 37.95 17 36.65 17 34.5v-21Z" />
                    </svg>
                  </span>
                ) : null}
                {'hoverGif' in project && project.hoverGif ? (
                  <HoverPriorityMedia
                    type="image"
                    src={project.hoverGif}
                    poster={optimizedImageSrc(project.image)}
                    alt=""
                    className="project-hover-gif"
                    imgProps={{
                      loading: 'eager',
                      decoding: 'async',
                      draggable: false,
                      'aria-hidden': true,
                      style: {
                        width: '100%',
                        height: '100%',
                        display: 'block',
                        objectFit: 'cover',
                        objectPosition: 'center',
                        background: 'transparent',
                        transform: 'scale(1.05)',
                      },
                    }}
                  />
                ) : null}
                <span className="project-hover-label">查看作品详情</span>
              </div>
              <h3>{project.title}</h3>
              <div className="project-meta">
                <span>{project.tag}</span>
                <span>{project.year}</span>
              </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      {selectedProject && (
        <motion.section
          className="project-detail"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button className="detail-back" type="button" onClick={() => setSelectedProject(null)}>
            <span><ArrowLeft size={18} /></span>
            返回作品列表
          </button>

          <div className="detail-inner">
            <div className="detail-hero">
              <div>
                <p className="eyebrow">Project Detail</p>
                <h2>{selectedProject.title}</h2>
                <p>{selectedProject.desc}</p>
              </div>
              <div className="detail-facts">
                <div>
                  <span>Category</span>
                  <strong>{selectedProject.tag}</strong>
                </div>
                <div>
                  <span>Year</span>
                  <strong>{selectedProject.year}</strong>
                </div>
                <div>
                  <span>Role</span>
                  <strong>Visual / Motion / AI</strong>
                </div>
              </div>
            </div>

            <div className="detail-gallery">
              {'video' in selectedProject && selectedProject.video && (
                <motion.figure
                  className="detail-video"
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5 }}
                >
                  <MediaProgressLoader
                    type="video"
                    active
                    src={selectedProject.video}
                    poster={optimizedVideoPoster(selectedProject.video)}
                    alt={selectedProject.title}
                    videoProps={{ controls: true, autoPlay: true, muted: true, loop: true, playsInline: true, preload: 'metadata' }}
                  />
                </motion.figure>
              )}
              {'docsEmbed' in selectedProject && selectedProject.docsEmbed && (
                <motion.figure
                  className="detail-docs"
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5 }}
                >
                  <iframe
                    srcDoc={selectedProject.docsEmbed}
                    title={`${selectedProject.title} 设计说明`}
                    loading="lazy"
                    onLoad={(event) => {
                      // 同源时按文档实际高度撑开 iframe；跨域抛异常则保持 CSS 高度内部滚动。
                      try {
                        const doc = event.currentTarget.contentDocument;
                        if (doc?.documentElement) event.currentTarget.style.height = `${doc.documentElement.scrollHeight}px`;
                      } catch {
                        /* cross-origin: keep CSS height */
                      }
                    }}
                  />
                </motion.figure>
              )}
              {getDetailMedia(selectedProject).map((media, index) =>
                media.kind === 'video' ? (
                  <motion.figure
                    key={`${selectedProject.title}-${media.src}`}
                    initial={{ opacity: 0, y: 36 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.5, delay: index * 0.04 }}
                  >
                    <video controls preload="metadata" playsInline src={cdnAsset(media.src)} />
                  </motion.figure>
                ) : (
                  <motion.figure
                    key={`${selectedProject.title}-${media.src}`}
                    initial={{ opacity: 0, y: 36 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.5, delay: index * 0.04 }}
                  >
                    <img src={optimizedImageSrc(media.src)} srcSet={optimizedImageSrcSet(media.src, true)} sizes="(max-width: 720px) 100vw, 50vw" alt={`${selectedProject.title} 详情 ${index + 1}`} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
                  </motion.figure>
                ),
              )}
            </div>

            <div className="detail-footer">
              <p className="eyebrow">Next</p>
              <button type="button" onClick={() => setSelectedProject(null)}>继续浏览作品</button>
            </div>
          </div>
        </motion.section>
      )}

      <section className="section motion-wall-section" id="motion-wall">
        <div className="section-head compact">
          <p className="eyebrow">MOTION ARCHIVE</p>
          <p>收录动态图形、AI 视觉、品牌动效与界面实验</p>
        </div>
        <MotionMasonry items={motionItems} />
      </section>

      <section className="section strengths-section" id="strengths">
        <div className="section-head compact">
          <p className="eyebrow">Core Advantages</p>
          <h2>个人优势</h2>
        </div>
        <div className="strength-grid">
          {strengths.map((item) => (
            <article
              className="strength-card border-glow"
              key={item.title}
              onPointerMove={handleBorderGlowMove}
              onPointerLeave={handleBorderGlowLeave}
            >
              <item.icon size={24} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="contact-finale" id="contact">
        <div className="finale-inner">
          <p className="eyebrow">Contact</p>
          <h2>期待与你一起，让好的设计创造更多价值！</h2>
          <div className="finale-actions">
            <a
              className={activeContact === 'email' ? 'is-active' : ''}
              href="mailto:825324414@qq.com"
              onClick={() => setActiveContact('email')}
            >
              <Mail size={18} />
              825324414@qq.com
            </a>
            <a
              className={activeContact === 'phone' ? 'is-active' : ''}
              href="tel:17766053112"
              onClick={() => setActiveContact('phone')}
            >
              <Phone size={18} />
              17766053112
            </a>
            <a
              className={activeContact === 'zcool' ? 'is-active' : ''}
              href="https://www.zcool.com.cn/u/16926202"
              target="_blank"
              rel="noreferrer"
              onClick={() => setActiveContact('zcool')}
            >
              <BadgeCheck size={18} />
              站酷主页
            </a>
            <div className="finale-wechat-wrap" ref={footerWechatRef}>
              <button
                type="button"
                className={`finale-wechat-button${activeContact === 'wechat' ? ' is-active' : ''}`}
                aria-expanded={wechatOpen}
                onClick={() => {
                  setWechatOpen((open) => !open);
                  setActiveContact('wechat');
                }}
              >
                <MessageCircle size={18} />
                微信
              </button>
              <div className={`contact-bubble finale-wechat-bubble${wechatOpen ? ' is-open' : ''}`} role="dialog" aria-hidden={!wechatOpen}>
                <img src={optimizedImageSrc('/contact/contact-wechat.jpg')} srcSet={optimizedImageSrcSet('/contact/contact-wechat.jpg')} sizes="180px" alt="微信二维码" decoding="async" />
              </div>
            </div>
          </div>
          <div className="footer-line">
            <span>Portfolio 2026</span>
            <span>Zhao Weidong</span>
          </div>
        </div>
      </section>

    </main>
  );
}
