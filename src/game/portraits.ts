import titleBgUrl from '../assets/images/title_bg_1797303771412.jpg';
import alienUrl from '../assets/images/char_alien_1797303771225.jpg';
import demonUrl from '../assets/images/char_demon_1797303772336.jpg';
import aiJudgeUrl from '../assets/images/char_ai_judge_1797303774415.jpg';
import gourmetUrl from '../assets/images/char_gourmet_1797303773244.jpg';

const PORTRAIT_MAP: Record<string, string> = {
  alien_commander: alienUrl,
  stingy_demon: demonUrl,
  ai_judge: aiJudgeUrl,
  gourmet_critic: gourmetUrl,
};

export function getTitleBackdropUrl(): string {
  return titleBgUrl;
}

export function getPortraitUrl(scenarioId: string, fallbackUrl: string): string {
  return PORTRAIT_MAP[scenarioId] ?? fallbackUrl;
}
