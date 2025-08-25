import { FC } from 'react';
import { Helmet } from 'react-helmet-async';

export interface SeoComponentProps {
  title: string;
  description: string;
  keywords: string;
}

const SeoComponent: FC<SeoComponentProps> = ({ title, description, keywords }) => {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
};

export default SeoComponent;
