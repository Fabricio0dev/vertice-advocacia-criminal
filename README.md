# VÉRTICE | Advocacia Criminal — site demonstrativo

Marca **100% fictícia**. Vite + React 19 + TypeScript + Tailwind CSS v4 + GSAP/ScrollTrigger + Lenis + Three.js (puro, procedural).

```
npm install
npm run dev        # desenvolvimento
npm run build      # tsc --noEmit + build de produção
npm run preview    # serve dist/ em http://localhost:4173
```

Parâmetros de teste na URL: `?fallback` força o Monólito em CSS 3D (sem WebGL); `?motion=full` ignora `prefers-reduced-motion`.

## Onde substituir
- Textos, áreas, equipe, FAQ, contatos: `src/data/siteContent.ts`
- Retratos: `team` em `src/data/siteContent.ts` + `PortraitPlaceholder` em `src/components/sections/TeamSection.tsx`
- Envio real do formulário: bloco "MODO DEMONSTRATIVO" em `onSubmit` de `src/components/sections/ContactSection.tsx`
- WhatsApp real: `contact.whatsappUrl` em `src/data/siteContent.ts`
- Indexação: remova a meta `robots` em `index.html` ao adaptar para marca real
