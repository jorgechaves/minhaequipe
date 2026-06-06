# Minha Equipe

Aplicativo web responsivo para controle de equipes de campanha em campo.

## Rodar localmente

```bash
cp public/env.example.js public/env.js
npm run dev
```

Acesse `http://localhost:4174`.

Sem Supabase configurado, o app roda em modo demonstracao com dados salvos no `localStorage`. Para produção, configure `.env`, Supabase Auth, migrações, Storage privado e Google Maps conforme [docs/supabase-setup.md](docs/supabase-setup.md).

## Funcionalidades implementadas

- Login por e-mail com fluxo de magic link Supabase.
- App do colaborador com check-in/checkout, GPS, raio padrão de campanha e selfie obrigatória.
- Portal com dashboard, mapa de locais, contagem de presentes e refresh de 30 segundos.
- Cadastros administrativos de campanha, equipe, pessoa e local.
- Regras de perfil para Administrador, Coordenador, Observador e Colaborador.
- Migração Supabase com tabelas, constraints, RLS e bucket privado para selfies.

## Scripts

```bash
npm run dev
npm run build
npm test
```
