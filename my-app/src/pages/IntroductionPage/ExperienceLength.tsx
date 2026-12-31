import { profile } from '../../data/profile';
import { useHydrated } from '../../hooks/useHydrated';
import { formatDuration, workMonths } from '../../lib/experience';

/**
 * 年資。HTML 裡是 build 當天算的值；瀏覽器接手後換 key 重新掛載，用當下的日期再算一次，
 * 所以久沒部署時訪客看到的仍是對的。
 */
export function ExperienceLength() {
  const hydrated = useHydrated();
  return (
    <span key={hydrated ? 'now' : 'build'} suppressHydrationWarning>
      {formatDuration(workMonths(profile.experience, new Date()))}
    </span>
  );
}
