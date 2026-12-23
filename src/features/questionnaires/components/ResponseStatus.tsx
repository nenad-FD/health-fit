import { Label } from '@/shared/ui';
import { RESP_STATUS } from '../constants';
import type { FormResponse } from '@/types';

export const Status = ({ r }: { r: FormResponse }) => <Label color={RESP_STATUS[r.status][1]}>{RESP_STATUS[r.status][0]}</Label>;
