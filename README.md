# Scientific Software Development Mapping

Pipeline de suporte ao mapeamento sistemático dos processos e metodologias de desenvolvimento de software científico.

## Setup

```bash
yarn install
cp .env.example .env
# Preencha GEMINI_API_KEY (e outras keys quando for usar os respectivos provedores)
```

## Scripts

### Merge IEEE + Scopus

Unifica exports em `data/raw/` e grava o CSV deduplicado:

```bash
yarn merge
```

Saída: `data/processed/estudos_mesclados_unificados.csv`

### Triagem com LLM

Avalia título/abstract com um provedor por execução:

```bash
yarn evaluate --provider gemini --limit 5
yarn evaluate --provider cursor --limit 5
```

Flags úteis:

| Flag | Descrição |
|------|-----------|
| `--provider` | `gemini`, `cursor` (implementados); `openai` / `grok` (stubs xAI/OpenAI) |
| `--model` | Override do modelo (`GEMINI_MODEL` / `CURSOR_MODEL`); default Cursor: `grok-4.7` |
| `--input` | CSV de entrada (default: `data/processed/estudos_mesclados_unificados.csv`) |
| `--output` | CSV de saída (default: `data/output/evaluations_<provider>.csv`) |
| `--limit N` | Avaliar no máximo N papers |
| `--offset N` | Pular os primeiros N papers do input |
| `--dry-run` | Só lista o que seria avaliado, sem chamar a API |
| `--delay-ms` | Delay entre requests (default: 500) |

Para o provider `cursor`, defina `CURSOR_API_KEY` (Dashboard → Integrations). O modelo padrão é Grok 4.7 via Cursor SDK.

A execução faz resume: papers já presentes no CSV de saída (por DOI ou título) são pulados.

## Estrutura

```
data/raw/          exports das bases
data/processed/    CSV unificado
data/output/       avaliações por provedor
docs/              protocolo de pesquisa
src/scripts/       CLIs (merge, evaluate)
src/providers/     adaptadores LLM
```

## Typecheck

```bash
yarn typecheck
```
