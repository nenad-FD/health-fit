import dayjs from 'dayjs';

export const ago = (d: number) => dayjs().subtract(d, 'day').format('YYYY-MM-DD');
export const ahead = (d: number) => dayjs().add(d, 'day').format('YYYY-MM-DD');
export const todayIdx = () => (dayjs().day() + 6) % 7;
export const iso = () => dayjs().format('YYYY-MM-DD');
