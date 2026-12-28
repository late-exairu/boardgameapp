import add from '../../assets/icons/add.svg';
import addInButton from '../../assets/icons/add-in-button.svg';
import addOnPrimary from '../../assets/icons/add-on-primary.svg';
import alert from '../../assets/icons/alert.svg';
import arrowLeft from '../../assets/icons/arrow-left.svg';
import chevronDown from '../../assets/icons/chevron-down.svg';
import chevronRight from '../../assets/icons/chevron-right.svg';
import menuEditProfile from '../../assets/icons/menu-edit-profile.svg';
import menuLock from '../../assets/icons/menu-lock.svg';
import menuLogOut from '../../assets/icons/menu-log-out.svg';
import menuStats from '../../assets/icons/menu-stats.svg';
import close from '../../assets/icons/close.svg';
import eyeOff from '../../assets/icons/eye-off.svg';
import eyeOnOutline from '../../assets/icons/eye-on-outline.svg';
import eyeOnPupil from '../../assets/icons/eye-on-pupil.svg';
import game from '../../assets/icons/game.svg';
import loading from '../../assets/icons/loading.svg';
import mail from '../../assets/icons/mail.svg';
import navCollection from '../../assets/icons/nav-collection.svg';
import navHome from '../../assets/icons/nav-home.svg';
import navProfile from '../../assets/icons/nav-profile.svg';
import navSessions from '../../assets/icons/nav-sessions.svg';
import people from '../../assets/icons/people.svg';
import search from '../../assets/icons/search.svg';
import success from '../../assets/icons/success.svg';
import timeSmall from '../../assets/icons/time-small.svg';
import time from '../../assets/icons/time.svg';

/**
 * A Figma icon frame is a fixed box; each vector sits in it at `inset` and its SVG overflows that
 * box by `bleed` (stroke width). Geometry is copied from the design so icons render 1:1.
 */
interface IconPart {
  src: string;
  inset: string;
  bleed: string;
}

export interface IconDefinition {
  size: number;
  parts: IconPart[];
}

const full = (src: string, size = 24): IconDefinition => ({ size, parts: [{ src, inset: '0', bleed: '0' }] });

export const icons = {
  add: full(add),
  addInButton: full(addInButton),
  addOnPrimary: full(addOnPrimary),
  alert: full(alert),
  arrowLeft: full(arrowLeft),
  chevronDown: full(chevronDown),
  chevronRight: full(chevronRight),
  menuEditProfile: full(menuEditProfile),
  menuStats: full(menuStats),
  menuLogOut: full(menuLogOut),
  menuLock: { size: 24, parts: [{ src: menuLock, inset: '12.5% 18.75%', bleed: '-4.17% -5%' }] },
  search: full(search),
  people: full(people, 16),
  timeSmall: { size: 16, parts: [{ src: timeSmall, inset: '12.5%', bleed: '-6.25%' }] },
  close: full(close),
  loading: full(loading),
  eyeOff: { size: 24, parts: [{ src: eyeOff, inset: '14.58% 10.42%', bleed: '-4.41% -3.95%' }] },
  eyeOn: {
    size: 24,
    parts: [
      { src: eyeOnOutline, inset: '20.83% 10.42%', bleed: '-5.36% -3.95%' },
      { src: eyeOnPupil, inset: '35.42%', bleed: '-10.71%' },
    ],
  },
  mail: { size: 34, parts: [{ src: mail, inset: '20.83% 12.5%', bleed: '-5.04% -3.92%' }] },
  success: { size: 34, parts: [{ src: success, inset: '12.5%', bleed: '-3.92%' }] },
  time: { size: 34, parts: [{ src: time, inset: '12.5%', bleed: '-3.92%' }] },
  game: { size: 34, parts: [{ src: game, inset: '10.42% 14.58%', bleed: '-3.72% -4.15%' }] },
  navHome: { size: 24, parts: [{ src: navHome, inset: '19.38% 16.67% 16.67% 16.67%', bleed: '-4.89% -4.69%' }] },
  navCollection: {
    size: 24,
    parts: [{ src: navCollection, inset: '17.71% 11.46% 10.42% 9.38%', bleed: '-4.35% -3.95%' }],
  },
  navSessions: {
    size: 24,
    parts: [{ src: navSessions, inset: '15.63% 15.62% 15.62% 8.33%', bleed: '-4.55% -4.11%' }],
  },
  navProfile: { size: 24, parts: [{ src: navProfile, inset: '25% 26.04% 18.75% 26.04%', bleed: '-5.56% -6.52%' }] },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof icons;
