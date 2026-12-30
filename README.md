# VÉRTICE | Advocacia Criminal — site demonstrativo

Marca **100% fictícia**. Vite + React 19 + TypeScript + Tailwind CSS v4 + GSAP/ScrollTrigger + Lenis + Three.js (puro, procedural).

```
npm install
npm run dev        # desenvolvimento
npm run build      # tsc --noEmit + build de produção
npm run preview    # serve dist/ em http://localhost:4173
```

**Celulares lentos:** todos recebem o 3D e as animações. O site mede a placa antes de mostrar a cena e ajusta só a nitidez, ao vivo (`src/lib/nitidez.ts`). Sem placa 3D, ou se ela não der conta, entra o Monólito em CSS 3D, com a mesma coreografia. Se o celular tirar a placa do site, o 3D volta sozinho.

Parâmetros de teste na URL: `?diagnostico` mostra um painel com quadros por segundo e nitidez; `?placa=fraca` aceita desenho por software; `?fallback` força o Monólito em CSS 3D (sem WebGL); `?motion=full` ignora `prefers-reduced-motion`.

## Onde substituir
- Textos, áreas, equipe, FAQ, contatos: `src/data/siteContent.ts`
- Retratos: `team` em `src/data/siteContent.ts` + `PortraitPlaceholder` em `src/components/sections/TeamSection.tsx`
- Envio real do formulário: bloco "MODO DEMONSTRATIVO" em `onSubmit` de `src/components/sections/ContactSection.tsx`
- WhatsApp real: `contact.whatsappUrl` em `src/data/siteContent.ts`
- Indexação: remova a meta `robots` em `index.html` ao adaptar para marca real
