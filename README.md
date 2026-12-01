# Pré-conciliação de recebimentos (front)

Tela para o financeiro conferir a pré-conciliação do mês: envia os CSVs do CRM e dos extratos, vê cada crédito classificado (Sim, Parcial ou Não) com o motivo, os registros do CRM que ficaram sem recebimento e os alertas, e baixa as planilhas em `.zip`.

A regra de negócio fica toda na API ([ttw-backend](https://github.com/FATEC-BOYS/ttw-backend)). Este front só envia os arquivos e apresenta o resultado.

## Em produção

- **Tela:** https://ttw-frontend-eight.vercel.app. Clique em "Usar os arquivos do desafio" para ver o resultado sem enviar nada.
- **API:** https://ttw-backend-sigma.vercel.app (documentação em [/docs](https://ttw-backend-sigma.vercel.app/docs)).

Os dados do desafio são fictícios.

## Vídeo da solução

[![Vídeo de 87 segundos explicando a solução (clique para assistir)](https://raw.githubusercontent.com/FATEC-BOYS/ttw-backend/main/docs/video-capa.jpg)](https://github.com/FATEC-BOYS/ttw-backend/blob/main/docs/ttw-pre-conciliacao.mp4)

O vídeo fica no repositório do backend, junto com a explicação completa das decisões.

## Como rodar

Requer Node 20.19+ e a API rodando (no backend: `make api`).

```bash
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm install
npm run dev                 # http://localhost:5173
```

Na API, libere a origem do front: `CORS_ORIGENS=http://localhost:5173`.

Outros comandos:

```bash
npm test          # testes (vitest)
npm run build     # typecheck + build de produção em dist/
```

## O que a tela mostra

- **Faixa por conta**: cada crédito é um trecho com largura proporcional ao valor, na cor da classificação. As contas não se somam (cada uma tem sua moeda). Selecionar um trecho leva à linha correspondente na tabela.
- **Créditos**: filtro por classificação, busca por nome, ID do CRM ou motivo, e o motivo completo de cada decisão.
- **CRM sem recebimento**: registros não usados, com a observação do que chegou perto (outro mês, outra moeda, empate, duplicidade). REPASSE aparece como descartado.
- **Alertas**: agrupados por urgência.
- **Usar os arquivos do desafio**: roda sobre os três CSVs do enunciado sem precisar enviá-los.

No celular, as tabelas viram fichas.

## Decisões

- **Sem biblioteca de componentes.** React, Vite e TypeScript, com CSS próprio: a tela é pequena e uma biblioteca traria mais peso do que ganho.
- **Valores chegam como texto decimal** da API e só são convertidos para exibição; nenhum cálculo financeiro é feito no navegador.
- **Endereço da API em variável de ambiente** (`VITE_API_URL`). Sem ela, a tela mostra o erro em vez de usar um endereço embutido.
- **Identidade visual da TTW**: oliva `#3D451F`, areia `#C7A878` e os neutros da marca; os estados usam os tons das marcas do grupo. A moldura com entalhe em "V" no resumo vem do grafismo da marca. Todas as cores e fontes ficam em variáveis no topo de `src/estilos.css`.
- **Acessibilidade**: foco visível, estados com texto além da cor (o "Não" também tem hachura), navegação por teclado e respeito a `prefers-reduced-motion`.

## Deploy na Vercel

Importe o repositório na Vercel (o preset Vite é detectado sozinho) e defina:

| Variável | Valor |
|---|---|
| `VITE_API_URL` | URL do deploy do `ttw-backend`, sem barra no final |

Depois, no projeto do backend, defina `CORS_ORIGENS` com a URL deste front.

Os dados do desafio são fictícios.
