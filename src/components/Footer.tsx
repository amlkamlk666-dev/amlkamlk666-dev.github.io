import { site } from '@/data/content';

const Footer = () => {
  return (
    <footer className="text-center py-10 text-gray-600 text-sm border-t border-white/5">
      <p>{site.copyright.replace('{year}', String(new Date().getFullYear()))}</p>
    </footer>
  );
};

export default Footer;
