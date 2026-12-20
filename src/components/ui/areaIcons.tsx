import { Boxes, ChartLine, Fingerprint, Hourglass, LockOpen, ScanSearch, ShieldHalf, Users, type LucideIcon } from 'lucide-react';
import type { AreaGlyph } from '../../data/siteContent';

export const areaIcons: Record<AreaGlyph, LucideIcon> = {
  defesa: ShieldHalf,
  economicos: ChartLine,
  juri: Users,
  habeas: LockOpen,
  investigacao: ScanSearch,
  patrimonio: Boxes,
  digitais: Fingerprint,
  execucao: Hourglass,
};
