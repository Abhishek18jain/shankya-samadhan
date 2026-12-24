import { useLanguage } from '../../context/LanguageContext';
import { PagePlaceholder } from '../../components/PagePlaceholder';

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <PagePlaceholder
      title={t.common.notFoundTitle}
      description={t.common.notFoundDescription}
      links={[{ label: t.common.backToHome, to: '/' }]}
    />
  );
}
