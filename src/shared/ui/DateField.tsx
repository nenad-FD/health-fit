import { DatePicker, type DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

type Props = Omit<DatePickerProps, 'value' | 'onChange'> & { label: string; value: string | undefined; onChange: (iso: string) => void; error?: boolean; helperText?: string };
/** Datum kao YYYY-MM-DD tekst, prikaz DD.MM.YYYY */
export const DateField = ({ label, value, onChange, error, helperText, ...p }: Props) => <DatePicker label={label} value={value ? dayjs(value) : null} onChange={(d) => onChange(d?.isValid() ? d.format('YYYY-MM-DD') : '')} format="DD.MM.YYYY" slotProps={{ textField: { fullWidth: true, error, helperText } }} {...p} />;
