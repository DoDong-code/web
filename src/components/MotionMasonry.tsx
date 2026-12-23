import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import MediaProgressLoader from './MediaProgressLoader';
import { cdnAsset, USE_LOCAL_ASSETS } from '../lib/assetCdn';
import './MotionMasonry.css';

export type MotionItem = { id: string; src: string; type: 'image' | 'video'; alt: string; aspectRatio?: number; poster?: string; animated?: boolean; animatedSrc?: string };
type MotionMasonryProps = { items: MotionItem[] };
type Layout = { x: number; y: number; width: number; height: number };
type Placed = Layout;
const LOCAL_MOTION_FILES = new Set(['报名界面待机.mp4', '镜头1.mp4', '赛事转场动画.mp4']);
// Local preview is the only mode that needs this: the three archive videos live
// in local-assets there, while production reads them from COS under the same
// dist path as everything else.
const MOTION_LOCAL_VIDEO_DIR = '/local-assets/motion-archive/';
const localMotionPath = (src?: string) => {
  if (!src || !USE_LOCAL_ASSETS) return src;
  const filename = src.split('/').pop() ?? '';
  if (LOCAL_MOTION_FILES.has(filename)) return `${MOTION_LOCAL_VIDEO_DIR}${filename}`;
  return src;
};
const localizeMotionItem = (item: MotionItem): MotionItem => ({
  ...item,
  src: localMotionPath(cdnAsset(item.src)) ?? item.src,
  poster: localMotionPath(cdnAsset(item.poster)),
  animatedSrc: localMotionPath(cdnAsset(item.animatedSrc)),
});
const hoverVideoRegistry = new Set<HTMLVideoElement>();
const playingHoverVideos = new Set<HTMLVideoElement>();
const hoveredHoverVideos = new Set<HTMLVideoElement>();

function HoverVideo({ item, onRatio, onError, playAll }: { item: MotionItem; onRatio: (width: number, height: number) => void; onError: () => void; playAll: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const timerRef = useRef<number | null>(null);
  const unloadRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (unloadRef.current) window.clearTimeout(unloadRef.current);
    const video = videoRef.current;
    if (video) {
      video.pause();
      hoverVideoRegistry.delete(video);
      playingHoverVideos.delete(video);
      hoveredHoverVideos.delete(video);
    }
  }, []);

  useEffect(() => {
    if (playAll) {
      setHovered(true);
      setMounted(true);
      return;
    }
    setHovered(false);
    const video = videoRef.current;
      video?.pause();
    if (video) {
      playingHoverVideos.delete(video);
      hoveredHoverVideos.delete(video);
    }
    setMounted(false);
    setReady(false);
  }, [playAll]);

  const handleEnter = () => {
    setHovered(true);
    if (unloadRef.current) window.clearTimeout(unloadRef.current);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setMounted(true), 150);
  };

  const handleLeave = () => {
      if (playAll) return;
    setHovered(false);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const video = videoRef.current;
    video?.pause();
    if (video) {
      playingHoverVideos.delete(video);
      hoveredHoverVideos.delete(video);
    }
    unloadRef.current = window.setTimeout(() => {
      setMounted(false);
      setReady(false);
    }, 500);
  };

  const handleCanPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setReady(true);
    if (!hovered) return;
    hoveredHoverVideos.add(video);
    if (!playAll && playingHoverVideos.size >= 2) {
      const first = playingHoverVideos.values().next().value as HTMLVideoElement | undefined;
      first?.pause();
      if (first) playingHoverVideos.delete(first);
    }
    playingHoverVideos.add(video);
    void video.play().catch(() => undefined);
  };

  return (
    <div className="motion-hover-video" onPointerEnter={handleEnter} onPointerLeave={handleLeave}>
      {item.poster ? <img className="motion-hover-poster" src={item.poster} alt="" aria-hidden="true" loading="lazy" decoding="async" onLoad={(event) => onRatio(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)} /> : <span className="motion-hover-poster motion-hover-poster--fallback" aria-hidden="true" />}
      {mounted ? <MediaProgressLoader type="video" active src={item.src} poster={item.poster} alt={item.alt} className={ready ? 'is-ready' : ''} onMetadata={onRatio} onReady={(element) => { const video = element as HTMLVideoElement; videoRef.current = video; hoverVideoRegistry.add(video); handleCanPlay(); }} onError={() => { setReady(false); }} videoProps={{ muted: true, loop: true, playsInline: true, autoPlay: true, preload: 'metadata', fetchPriority: 'high', 'aria-label': item.alt }} /> : null}
    </div>
  );
}

function HoverImage({ item, onRatio, onError, playAll, fill }: { item: MotionItem; onRatio: (width: number, height: number) => void; onError: () => void; playAll: boolean; fill?: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const timerRef = useRef<number | null>(null);
  const unloadRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (unloadRef.current) window.clearTimeout(unloadRef.current);
  }, []);

  useEffect(() => {
    if (playAll) {
      setMounted(true);
      return;
    }
    setMounted(false);
    setReady(false);
  }, [playAll]);

  const handleEnter = () => {
    if (unloadRef.current) window.clearTimeout(unloadRef.current);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setMounted(true), 150);
  };

  const handleLeave = () => {
    if (playAll) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    unloadRef.current = window.setTimeout(() => {
      setMounted(false);
      setReady(false);
    }, 500);
  };

  return (
    <div className="motion-hover-image" onPointerEnter={handleEnter} onPointerLeave={handleLeave}>
      {item.poster ? <img className={`motion-hover-poster${fill ? ' motion-hover-poster--fill' : ''}`} src={item.poster} alt="" aria-hidden="true" loading="lazy" decoding="async" onLoad={(event) => onRatio(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)} /> : <span className="motion-hover-poster motion-hover-poster--fallback" aria-hidden="true" />}
      {mounted ? <MediaProgressLoader type="image" active src={item.animatedSrc || item.src} poster={item.poster} alt={item.alt} className={`motion-hover-image-media${fill ? ' motion-hover-image-media--fill' : ''}${ready ? ' is-ready' : ''}`} onMetadata={onRatio} onReady={() => setReady(true)} onError={() => { setReady(false); }} imgProps={{ loading: 'eager', fetchPriority: 'high', decoding: 'async', draggable: false }} /> : null}
    </div>
  );
}
// 列数断点按「视口宽」计（window.innerWidth），不再按容器宽——容器比视口窄约 87px，
// 按容器断点会让用户实测的宽度整体提前掉档。数值对齐 2K 屏（150% 缩放）截图实测：
// 截图物理像素 ÷1.5 = CSS 视口宽 → 1783→6 列、<1000→4 列、<890→3 列、<550→2 列。
// 1000–1783 区间未指定，按阶梯插入 5 列，避免 4→6 直接跳档；≥1600 维持原 8 列宽屏布局。
const getColumns = (viewportWidth: number) => {
  if (viewportWidth >= 1600) return 8;
  if (viewportWidth >= 1189) return 6;
  if (viewportWidth >= 667) return 5;
  if (viewportWidth >= 593) return 4;
  if (viewportWidth >= 367) return 3;
  return 2;
};
const hashString = (value: string) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};
// Pinned to the front of the wall so the hero media is always visible first:
// the three archive videos plus the two featured animated tiles.
const PRIORITY_MOTION_IDS = ['报名界面待机', '方-动态3-1', '镜头1', '方-动态4', '赛事转场动画'];
// The two featured animated tiles bake black letterbox bars into their frames;
// this class lets CSS scale/crop them flush to the tile so no bars show.
const FILL_MOTION_IDS = new Set(['方-动态3-1', '方-动态4']);
const stableMotionOrder = (source: MotionItem[]) => {
  const unique = Array.from(new Map(source.map((item) => [item.src, item])).values());
  const prioritySet = new Set(PRIORITY_MOTION_IDS);
  const priority = PRIORITY_MOTION_IDS
    .map((id) => unique.find((item) => item.id === id))
    .filter((item): item is MotionItem => Boolean(item));
  const remaining = unique.filter((item) => !prioritySet.has(item.id));
  const videos = remaining.filter((item) => item.type === 'video').sort((a, b) => hashString(a.id) - hashString(b.id));
  const images = remaining.filter((item) => item.type !== 'video').sort((a, b) => hashString(a.id) - hashString(b.id));
  const ordered: MotionItem[] = [...priority];
  let videoIndex = 0;
  let imageIndex = 0;
  while (imageIndex < images.length || videoIndex < videos.length) {
    for (let count = 0; count < 6 && imageIndex < images.length; count += 1) ordered.push(images[imageIndex++]);
    if (videoIndex < videos.length) ordered.push(videos[videoIndex++]);
  }
  return ordered;
};
// The manifest still names the full-size stills that were pruned; what actually
// ships is the -640/-1280 pair. Matching on the directory segment (not a
// prefix) keeps this working once src has been rewritten to a CDN URL.
const MOTION_STILLS_SEGMENT = '/motion-archive/stills/';
const splitStillsSrc = (src?: string) => {
  if (!src || !src.endsWith('.webp')) return null;
  const index = src.indexOf(MOTION_STILLS_SEGMENT);
  if (index < 0) return null;
  const file = src.slice(index + MOTION_STILLS_SEGMENT.length);
  if (file.includes('/')) return null;
  return {
    head: src.slice(0, index + MOTION_STILLS_SEGMENT.length),
    stem: file.slice(0, -'.webp'.length),
    // Remote URLs already went through encodeURI; re-encoding would double it.
    encoded: /^https?:\/\//i.test(src),
  };
};
const motionSrcSet = (src: string) => {
  const parts = splitStillsSrc(src);
  if (!parts) return undefined;
  const stem = parts.encoded ? parts.stem : encodeURI(parts.stem);
  return [640, 1280].map((width) => `${parts.head}${stem}-${width}.webp ${width}w`).join(', ');
};
const motionDisplaySrc = (src: string) => {
  const parts = splitStillsSrc(src);
  if (!parts) return src;
  const stem = parts.encoded ? parts.stem : encodeURI(parts.stem);
  return `${parts.head}${stem}-1280.webp`;
};
const isDeferredImage = (item: MotionItem) => item.type === 'image' && (item.animated === true || Boolean(item.animatedSrc) || /\.gif$/i.test(item.src));

export default function MotionMasonry({ items }: MotionMasonryProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const backgroundVideosRef = useRef(new Map<string, HTMLVideoElement>());
  const cardsRef = useRef(new Map<string, HTMLElement>());
  const isLightboxOpenRef = useRef(false);
  const activeOriginRef = useRef<string | null>(null);
  const entrancePlayedRef = useRef(false);
  const [loadedItems, setLoadedItems] = useState<MotionItem[]>(() => stableMotionOrder(items));
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [layouts, setLayouts] = useState<Record<string, Layout>>({});
  const [fullHeight, setFullHeight] = useState(0);
  const [layoutHeight, setLayoutHeight] = useState(900);
  const [cellSize, setCellSize] = useState(160);
  const [columns, setColumns] = useState(8);
  const [gap, setGap] = useState(12);
  const [collapsedHeight] = useState(() => Math.min(Math.max(window.innerHeight * 0.95, 900), 1080));
  const [expanded, setExpanded] = useState(false);
  const [activeItem, setActiveItem] = useState<MotionItem | null>(null);
  const [playAll, setPlayAll] = useState(false);
  const playAllRef = useRef(false);
  const [renderLimit, setRenderLimit] = useState(12);
  const [visibleVideos, setVisibleVideos] = useState(new Set<HTMLVideoElement>());
  const wasExpandedRef = useRef(false);
  const warned = useRef(new Set<string>());

  useEffect(() => {
    playAllRef.current = playAll;
  }, [playAll]);

  useEffect(() => {
    fetch(cdnAsset('/motion-archive/manifest.json'))
      .then((response) => response.ok ? response.json() : [])
      .then((manifest: MotionItem[]) => {
        if (manifest.length) setLoadedItems(stableMotionOrder(manifest.map(localizeMotionItem)));
      })
      .catch(() => undefined);
  }, []);

  const markFailure = (item: MotionItem) => {
    setFailed((current) => new Set(current).add(item.id));
    if (!warned.current.has(item.id)) { warned.current.add(item.id); console.warn(`[Motion Wall] 素材加载失败: ${item.src}`); }
  };
  const markRatio = (item: MotionItem, width: number, height: number) => {
    if (width && height) setRatios((current) => ({ ...current, [item.id]: width / height }));
  };

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const layout = () => {
      // 列数跟视口宽走（断点见 getColumns 注释）；格子尺寸仍按容器实际宽算
      const columns = getColumns(window.innerWidth);
      const gap = shell.clientWidth >= 1600 ? 10 : shell.clientWidth >= 980 ? 12 : 14;
      const size = (shell.clientWidth - gap * (columns - 1)) / columns;
      setCellSize(size);
      setColumns(columns);
      setGap(gap);
      const rows = Math.max(1, Math.ceil(loadedItems.filter((item) => !failed.has(item.id)).length / columns));
      const measuredHeight = rows * size + Math.max(0, rows - 1) * gap;
      setFullHeight(measuredHeight);
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [loadedItems, ratios, failed]);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell || !loadedItems.length || entrancePlayedRef.current) return;

    let observer: IntersectionObserver | null = null;
    const context = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.motion-masonry-item');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(items, { opacity: 1, filter: 'blur(0px)', y: 0 });
        entrancePlayedRef.current = true;
        return;
      }

      gsap.set(items, { opacity: 0, filter: 'blur(8px)', y: 72 });

      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        entrancePlayedRef.current = true;
        observer?.disconnect();
        gsap.to(items, {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 0.6,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'opacity,filter,transform',
        });
      }, { threshold: 0.12 });

      observer.observe(shell);
    }, shellRef);

    return () => {
      observer?.disconnect();
      context.revert();
    };
  }, [loadedItems]);

  useEffect(() => {
    if (!activeItem) return;
    isLightboxOpenRef.current = true;
    const originId = activeOriginRef.current;
    hoverVideoRegistry.forEach((video) => video.pause());
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      isLightboxOpenRef.current = false;
      document.body.style.overflow = '';
      hoverVideoRegistry.forEach((video) => {
        if (playAllRef.current || hoveredHoverVideos.has(video)) void video.play().catch(() => undefined);
      });
      cardsRef.current.get(originId ?? '')?.focus();
      activeOriginRef.current = null;
    };
  }, [activeItem]);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setActiveItem(null); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeItem]);

  const visibleItems = loadedItems.filter((item) => !failed.has(item.id));
  const renderedItems = expanded ? visibleItems : visibleItems.slice(0, renderLimit);
  useEffect(() => {
    if (expanded || renderLimit >= visibleItems.length) return;
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setRenderLimit((current) => Math.min(current + 24, visibleItems.length));
    }, { rootMargin: '900px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [expanded, renderLimit, visibleItems.length]);
  const openLightbox = (item: MotionItem) => { activeOriginRef.current = item.id; setActiveItem(item); };
  const toggleExpanded = () => {
    setExpanded((current) => {
      if (current) {
        window.setTimeout(() => {
          const section = shellRef.current?.closest<HTMLElement>('.motion-wall-section');
          if (!section) return;
          const top = section.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top, behavior: 'smooth' });
        }, 720);
      }
      return !current;
    });
  };
  useLayoutEffect(() => {
    if (wasExpandedRef.current && !expanded) {
      const section = shellRef.current?.closest<HTMLElement>('.motion-wall-section');
      if (section) window.scrollTo({ top: section.offsetTop, behavior: 'auto' });
    }
    wasExpandedRef.current = expanded;
  }, [expanded]);
  return (
    <div className="motion-wall-shell">
      <div className={`motion-wall-viewport${expanded ? ' is-expanded' : ''}${activeItem ? ' is-lightbox-open' : ''}`} style={{ '--motion-collapsed-height': `${collapsedHeight}px`, '--motion-full-height': `${fullHeight || 900}px` } as CSSProperties}>
      <div className="motion-wall-controls">
        <button className="motion-wall-play-all" type="button" onClick={() => setPlayAll((value) => !value)} aria-pressed={playAll}>
          {playAll ? 'Stop All' : 'Play All'}
        </button>
      </div>
      <div ref={shellRef} className={`motion-masonry${activeItem ? ' is-preview-open' : ''}`} style={{ '--motion-cell-size': `${cellSize}px`, '--motion-cols': `${columns}`, '--motion-gap': `${gap}px` } as CSSProperties}>
        {renderedItems.map((item, index) => {
          const ratio = ratios[item.id] ?? item.aspectRatio ?? 1;
          const shape = ratio >= 1.35 ? 'landscape' : ratio <= 0.75 ? 'portrait' : 'square';
          const layout = { x: 0, y: 0, width: 0, height: 0 };
          return <article ref={(node) => { if (node) cardsRef.current.set(item.id, node); }} className={`motion-masonry-item motion-item--${shape}`} key={item.id} style={{ left: layout.x, top: layout.y, width: layout.width, height: layout.height }} role="button" tabIndex={0} aria-label={`放大查看 ${item.alt}`} onClick={() => openLightbox(item)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(item); } }}>
            <div className="motion-masonry-media">
              {item.type === 'video' ? <HoverVideo item={item} playAll={playAll} onRatio={(width, height) => markRatio(item, width, height)} onError={() => markFailure(item)} /> : isDeferredImage(item) ? <HoverImage item={item} playAll={playAll} fill={FILL_MOTION_IDS.has(item.id)} onRatio={(width, height) => markRatio(item, width, height)} onError={() => markFailure(item)} /> : <img src={motionDisplaySrc(item.src)} srcSet={motionSrcSet(item.src)} sizes={shape === 'landscape' ? '(max-width: 593px) 100vw, (max-width: 667px) 66vw, (max-width: 1189px) 50vw, 33vw' : '(max-width: 367px) 50vw, (max-width: 593px) 33vw, (max-width: 667px) 25vw, (max-width: 1189px) 20vw, 16vw'} alt={item.alt} loading="lazy" decoding="async" draggable={false} onLoad={(event) => markRatio(item, event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)} onError={() => markFailure(item)} />}
            </div>
          </article>;
        })}
      </div>
      {!expanded && renderLimit < visibleItems.length ? <div ref={loadMoreRef} aria-hidden="true" className="motion-wall-load-sentinel" /> : null}
      {activeItem && createPortal(<div className="motion-lightbox" role="dialog" aria-modal="true" aria-label={activeItem.alt}>
        <button className="motion-lightbox-backdrop" type="button" aria-label="关闭预览" onClick={() => setActiveItem(null)} />
        <div className="motion-lightbox-content">
          <button ref={closeRef} className="motion-lightbox-close" type="button" aria-label="关闭预览" onClick={() => setActiveItem(null)}>×</button>
          {activeItem.type === 'video' ? <video src={activeItem.src} poster={activeItem.poster} muted autoPlay loop playsInline controls /> : <img src={motionDisplaySrc(activeItem.src)} srcSet={motionSrcSet(activeItem.src)} sizes="100vw" alt={activeItem.alt} />}
        </div>
      </div>, document.body)}
      </div>
      <button className="motion-wall-toggle" type="button" onClick={toggleExpanded} aria-label={expanded ? '收起全部' : '展开全部'} aria-expanded={expanded}><svg className="motion-wall-toggle-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={expanded ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></svg></button>
    </div>
  );
}
