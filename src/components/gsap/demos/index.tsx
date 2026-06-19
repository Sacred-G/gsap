'use client'

import type { ComponentType } from "react"
import type { DemoProps } from "./shared"
import {
  TextStaggerRevealDemo,
  TextWaveDemo,
  TextTypewriterDemo,
  TextGradientSlideDemo,
  TextMaskRevealDemo,
  TextPluginTypewriterDemo,
} from "./text"
import { HoverMagneticDemo, HoverTilt3dDemo, HoverScaleGlowDemo } from "./hover"
import {
  ScrollFadeUpDemo,
  ScrollParallaxDemo,
  ScrollCounterDemo,
  ScrollHorizontalDemo,
  ClipPathRevealDemo,
} from "./scroll"
import { TimelineHeroDemo, TimelineLoaderDemo, EntranceElasticBounceDemo } from "./timeline"
import { SvgPathDrawDemo, SvgOrbitDemo, SvgBlobMorphDemo } from "./svg"
import { ThreeDFlipCardDemo, ThreeDCubeRotateDemo, ThreeDLayeredHoverDemo } from "./threed"
import { MotionPathFlightDemo, MotionPathTrailDemo } from "./motionpath"
import {
  TextScrambleDemo,
  HoverSwipeRevealDemo,
  ScrollPinnedRevealDemo,
  TimelineProgressDemo,
  SvgPulseRingsDemo,
  ThreeDBookFlipDemo,
  MotionPathBezierDemo,
} from "./extra"
import {
  SplitTextWordRevealDemo,
  FlipLayoutTransitionDemo,
  PinnedStackedCardsDemo,
  SeamlessInfiniteLoopDemo,
  CursorFollowBlobDemo,
  DrawSvgPathDemo,
  MorphSvgShapeDemo,
  ThreeDCarouselRingDemo,
  DraggableThrowCardDemo,
  DraggableMagnifyingDockDemo,
  DraggableSliderKnobDemo,
  ScrambleTextCycleDemo,
  ObserverSwipeGalleryDemo,
  TextSplitChars3dDemo,
  CustomEaseBounceDemo,
  DraggableSnapCarouselDemo,
  CustomWiggleShakeDemo,
  ScrollSmootherParallaxDemo,
} from "./advanced"

export type DemoComponent = ComponentType<DemoProps>

export const DEMO_MAP: Record<string, DemoComponent> = {
  "text-stagger-reveal": TextStaggerRevealDemo,
  "text-wave": TextWaveDemo,
  "text-typewriter": TextTypewriterDemo,
  "text-gradient-slide": TextGradientSlideDemo,
  "text-mask-reveal": TextMaskRevealDemo,
  "hover-magnetic": HoverMagneticDemo,
  "hover-tilt-3d": HoverTilt3dDemo,
  "hover-scale-glow": HoverScaleGlowDemo,
  "scroll-fade-up": ScrollFadeUpDemo,
  "scroll-parallax": ScrollParallaxDemo,
  "scroll-counter": ScrollCounterDemo,
  "scroll-horizontal": ScrollHorizontalDemo,
  "timeline-hero": TimelineHeroDemo,
  "timeline-loader": TimelineLoaderDemo,
  "svg-path-draw": SvgPathDrawDemo,
  "svg-orbit": SvgOrbitDemo,
  "svg-blob-morph": SvgBlobMorphDemo,
  "3d-flip-card": ThreeDFlipCardDemo,
  "3d-cube-rotate": ThreeDCubeRotateDemo,
  "3d-layered-hover": ThreeDLayeredHoverDemo,
  "motionpath-flight": MotionPathFlightDemo,
  "motionpath-trail": MotionPathTrailDemo,
  "entrance-elastic-bounce": EntranceElasticBounceDemo,
  "text-scramble": TextScrambleDemo,
  "hover-swipe-reveal": HoverSwipeRevealDemo,
  "scroll-pinned-reveal": ScrollPinnedRevealDemo,
  "timeline-progress": TimelineProgressDemo,
  "svg-pulse-rings": SvgPulseRingsDemo,
  "3d-book-flip": ThreeDBookFlipDemo,
  "motionpath-bezier": MotionPathBezierDemo,
  "splittext-word-reveal": SplitTextWordRevealDemo,
  "flip-layout-transition": FlipLayoutTransitionDemo,
  "pinned-stacked-cards": PinnedStackedCardsDemo,
  "seamless-infinite-loop": SeamlessInfiniteLoopDemo,
  "cursor-follow-blob": CursorFollowBlobDemo,
  "drawsvg-path": DrawSvgPathDemo,
  "morphsvg-shape": MorphSvgShapeDemo,
  "3d-carousel-ring": ThreeDCarouselRingDemo,
  "draggable-throw-card": DraggableThrowCardDemo,
  "draggable-magnifying-dock": DraggableMagnifyingDockDemo,
  "draggable-slider-knob": DraggableSliderKnobDemo,
  "scrambletext-cycle": ScrambleTextCycleDemo,
  "observer-swipe-gallery": ObserverSwipeGalleryDemo,
  "clip-path-reveal": ClipPathRevealDemo,
  "text-split-chars-3d": TextSplitChars3dDemo,
  "customease-bounce": CustomEaseBounceDemo,
  "draggable-snap-carousel": DraggableSnapCarouselDemo,
  "textplugin-typewriter": TextPluginTypewriterDemo,
  "customwiggle-shake": CustomWiggleShakeDemo,
  "scrollsmoother-parallax": ScrollSmootherParallaxDemo,
}
