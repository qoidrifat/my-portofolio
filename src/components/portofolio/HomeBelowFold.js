// Barrel for lightweight below-the-fold Home sections so Rollup emits one
// shared lazy chunk instead of four 7-12 KB chunks, keeping bundle-count <= 18
// while keeping all four strictly off the initial LCP bundle.
export { default as AboutSection } from './AboutSection';
export { default as CareerTimelineSection } from './CareerTimelineSection';
export { default as GallerySection } from './GallerySection';
export { default as ContactSection } from './ContactSection';
