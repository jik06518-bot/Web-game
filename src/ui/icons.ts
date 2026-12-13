import {
  Swords,
  Compass,
  Trophy,
  Users,
  Target,
  HeartPulse,
  Crown,
  Timer,
  Boxes,
  ChevronRight,
  ChevronsRight,
  Settings,
  Volume2,
  VolumeX,
  Globe,
  Gamepad2,
  Info,
  X,
  ArrowLeft,
  UserRound,
  LayoutGrid,
  Pause,
  Play,
  Zap,
  Flame,
  Orbit,
  Wind,
  Crosshair,
  Shield,
  Hand,
  MoveUp,
  MoveDown,
  Sparkles,
  Star,
  RotateCcw,
  House,
  Rocket,
  FastForward,
  Check,
  Sun,
  Clock,
  Keyboard,
} from "lucide";
const icons = {
  Swords,
  Compass,
  Trophy,
  Users,
  Target,
  HeartPulse,
  Crown,
  Timer,
  Boxes,
  ChevronRight,
  ChevronsRight,
  Settings,
  Volume2,
  VolumeX,
  Globe,
  Gamepad2,
  Info,
  X,
  ArrowLeft,
  UserRound,
  LayoutGrid,
  Pause,
  Play,
  Zap,
  Flame,
  Orbit,
  Wind,
  Crosshair,
  Shield,
  Hand,
  MoveUp,
  MoveDown,
  Sparkles,
  Star,
  RotateCcw,
  House,
  Rocket,
  FastForward,
  Check,
  Sun,
  Clock,
  Keyboard,
};
export type Icon = keyof typeof icons;
export const modeIcons: Icon[] = [
  "Swords",
  "Compass",
  "Trophy",
  "Users",
  "Target",
  "HeartPulse",
  "Crown",
  "Timer",
  "Boxes",
];
export function icon(name: Icon) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name]
      .map(
        ([tag, attr]) =>
          "<" +
          tag +
          " " +
          Object.entries(attr)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          " />",
      )
      .join("") +
    "</svg>"
  );
}
