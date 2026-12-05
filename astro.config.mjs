// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import mermaid from 'astro-mermaid';
import tailwindcss from '@tailwindcss/vite';
import starlightAutoSidebar from 'starlight-auto-sidebar';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
    integrations: [
        mermaid({
            theme: 'forest',
            autoTheme: true,
        }),
        starlight({
            title: '自主勉強会資料',
            social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/c4h5ns/meetup-docs' }],
            sidebar: [
                {
                    label: 'コンテナ基礎',
                    items: [
                        {
                            label: '第1回',
                            items: [
                                {
                                    slug: 'container-basics/part-1',
                                },
                                {
                                    slug: 'container-basics/part-1/comparison-with-vm'
                                },
                                {
                                    slug: 'container-basics/part-1/key-linux-features'
                                },
                                {
                                    slug: 'container-basics/part-1/container-lifecycle'
                                },
                                {
                                    slug: 'container-basics/part-1/container-image-overview'
                                },
                                {
                                    slug: 'container-basics/part-1/docker-basic-instruction'
                                }
                            ]
                        },
                        {
                            label: '第2回',
                            items: [
                                {
                                    slug: 'container-basics/part-2'
                                },
                                {
                                    slug: 'container-basics/part-2/overlayfs-overview'
                                },
                                {
                                    slug: 'container-basics/part-2/dockerfile-and-overlayfs'
                                },
                                {
                                    slug: 'container-basics/part-2/bind-mount'
                                }
                            ]
                        },
                        {
                            label: '第3回',
                            items: [
                                {
                                    slug: 'container-basics/part-3'
                                },
                                {
                                    slug: 'container-basics/part-3/docker-network'
                                },
                                {
                                    slug: 'container-basics/part-3/docker-compose-overview'
                                }
                            ]
                        },
                        {
                            label: '第4回',
                            items: [
                                {
                                    slug: 'container-basics/part-4'
                                },
                                {
                                    slug: 'container-basics/part-4/image-optimization'
                                },
                                {
                                    slug: 'container-basics/part-4/ci'
                                },
                                {
                                    slug: 'container-basics/part-4/cd'
                                },
                                {
                                    slug: 'container-basics/part-4/setup'
                                }
                            ]
                        },
                        {
                            label: '第5回',
                            items: [
                                {
                                    slug: 'container-basics/part-5'
                                },
                                {
                                    slug: 'container-basics/part-5/authn-authz'
                                },
                                {
                                    slug: 'container-basics/part-5/cryptography'
                                },
                                {
                                    slug: 'container-basics/part-5/tls-pki'
                                },
                                {
                                    slug: 'container-basics/part-5/pqc'
                                },
                                {
                                    slug: 'container-basics/part-5/oauth-oidc'
                                }
                            ]
                        },
                        {
                            label: '第6回',
                            items: [
                                {
                                    slug: 'container-basics/part-6'
                                },
                                {
                                    slug: 'container-basics/part-6/single-to-multi-server'
                                },
                                {
                                    slug: 'container-basics/part-6/k8s-overview'
                                },
                                {
                                    slug: 'container-basics/part-6/k8s-concepts'
                                },
                                {
                                    slug: 'container-basics/part-6/comparison-ecs'
                                },
                                {
                                    slug: 'container-basics/part-6/microservices'
                                }
                            ]
                        },
                    ]
                },
                {
                    label: 'Appendix',
                    items: [
                        {
                            label: 'VSCode',
                            items: [
                                {
                                    slug: 'appendix/vscode/ssh'
                                }
                            ]
                        }
                    ]
                }
            ],
            customCss: [
                './src/styles/global.css'
            ],
            plugins: [
                starlightAutoSidebar(),
            ]
        }),
        react(),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
    adapter: cloudflare({
        imageService: "compile"
    }),
});
