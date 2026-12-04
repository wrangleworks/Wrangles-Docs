import {themes as prismThemes} from 'prism-react-renderer';

const {algoliaAiConfig} = require('./config/algolia-ai.cjs');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'WrangleWorks',
  tagline: "There's a process for that!",
  favicon: 'img/favicon.ico',

  url: 'https://docs.wrangles.com',
  baseUrl: '/',

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'algolia-site-verification',
        content: '5BB56AFE04D55C0D',
      },
    },
  ],

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  customFields: {
    recipeRunnerUrl: '/run-recipe',
  },

  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    '@docsearch/docusaurus-adapter',
    require.resolve('./plugins/search-index-version.cjs'),
    [
      '@docusaurus/plugin-content-docs',
      /** @type {import('@docusaurus/plugin-content-docs').Options} */
      ({
        id: 'registry',
        path: 'registry-docs',
        routeBasePath: 'py',
        sidebarPath: './sidebarsRegistry.js',
      }),
    ],
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: '/',
          exclude: [
            '**/_sources/**',
          ],
          remarkPlugins: [
            require('./src/remark/linksListMarker'),
            require('./src/remark/scrapedAttributes'),
          ],
        },
        blog: {
          showReadingTime: true,
        },
        theme: {
          // Use require.resolve to avoid path resolution quirks across environments.
          customCss: require.resolve('./src/css/custom.css'),
        },
        googleTagManager: {
          containerId: 'GTM-53M7W79',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      docsearch: {
        appId: 'TXAV6VOOEY',
        // Public, search-only key. Crawler credentials belong in Actions secrets.
        apiKey: 'd0b1d64531f6c15b0d14125db450ec58',
        indices: [{name: 'Wrangles Docs'}],
        // Search both the main docs and the Python Registry from every page.
        contextualSearch: false,
        placeholder: 'Search documentation',
        insights: false,
        ...algoliaAiConfig(process.env.ALGOLIA_AI_AGENT_ID),
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      navbar: {
        logo: {
          alt: 'WrangleWorks',
          src: 'img/wrangleworks-logo.svg?v=2',
          href: '/',
        },
        items: [
          {
            type: 'custom-wrangleMode',
            position: 'left',
          },
          {
            to: '/playground',
            position: 'left',
            label: 'Playground',
          },
        ],
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
