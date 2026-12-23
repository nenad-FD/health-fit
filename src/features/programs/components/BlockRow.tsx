import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon } from '@/shared/ui';
import type { Block } from '../blocks';

export const BlockRow = ({ b, onClick, on }: { b: Pick<Block, 'title' | 'hint' | 'icon'>; onClick: () => void; on?: boolean }) => <ButtonBase role={on === undefined ? undefined : 'option'} aria-selected={on} onMouseDown={(e) => e.preventDefault()} onClick={onClick} ref={(el) => { if (on && el) el.scrollIntoView({ block: 'nearest' }); }} sx={{ width: 1, gap: 1.5, p: 1, borderRadius: 1, textAlign: 'left', justifyContent: 'flex-start', bgcolor: on ? 'action.selected' : 'transparent', '&:hover': { bgcolor: 'action.hover' } }}><Box sx={(t) => ({ width: 36, height: 36, borderRadius: 1, display: 'grid', placeItems: 'center', flexShrink: 0, color: 'primary.main', bgcolor: alpha(t.palette.primary.main, 0.1) })}><Icon i={b.icon} /></Box><Box><Typography variant="subtitle2" sx={{ lineHeight: 1.4 }}>{b.title}</Typography><Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.3, display: 'block' }}>{b.hint}</Typography></Box></ButtonBase>;
