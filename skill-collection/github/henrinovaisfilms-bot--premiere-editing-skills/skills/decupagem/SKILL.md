---
name: decupagem
description: Analisa brutos de eventos com métricas locais de foco, exposição e movimento e propõe selects em XML para importar no Premiere. Use para decupagem, limpeza inicial e organização de takes de aftermovie ou same-day edit.
---

# Decupagem assistida

Produza sugestões de selects; a decisão editorial continua com o usuário. Não apague nem altere os brutos, não opere a sessão aberta do Premiere. Exporte uma sequência XML separada, com caminhos para os originais.

## Preparar

Use os scripts desta pasta, com o Python configurado por `scripts/setup.sh`. Leia o [README](../../README.md) para instalação e comandos. A análise numérica é local; as folhas enviadas ao assistente podem sair da máquina. Use somente mídia que o usuário pode processar nesse contexto.

Identifique as pastas de brutos, excluindo exports, referências e proxies. Crie `<projeto>/decupagem/projeto.json` inicialmente com `{"brutos":["Brutos"]}` e rode `inventario.py <projeto>`. Pergunte apenas o que ainda faltar: orientação, resolução, FPS, uso de slow e pessoas a excluir. Complete o JSON conforme [exemplo](../../examples/projeto.json). Não herde formato de outro trabalho.

## Processar

Execute em sequência, com o mesmo Python:

```text
inventario.py <projeto>
proxies.py <projeto> 4
analise.py <projeto> 4
decupa.py <projeto>
folhas.py <projeto> clipes
```

Verifique erros de proxy e `corrompidos.txt` antes de continuar. Métricas de nitidez, brilho e movimento são heurísticas, não reconhecimento de intenção, emoção ou qualidade artística. Os limiares de `decupa.py` podem ser sobrescritos em `projeto.json` no objeto `limiares`.

Leia as folhas e preencha `classificacao.csv`, com colunas `clipe,categoria,nota,descricao,excluir`. Use o ID exato do inventário (inclui um sufixo estável), nota de 1 a 5 e motivo textual para excluir; deixe `excluir` vazio para manter. Uma imagem por clipe não comprova ausência de uma pessoa: revise o trecho completo quando a exclusão for importante. Sem evidência suficiente, marque como pendente e não prometa exclusão garantida.

Use `folhas.py <projeto> tira <id> 12` para mais amostras. Configure `girar` por ID; confira visualmente rotação e enquadramento. `premiere_ignora_rotacao` é uma opção de compatibilidade, não uma regra universal de câmera. Não aplique cor, efeitos ou LUT sem solicitação.

Rode novamente `decupa.py` após classificar e então `xml_selects.py <projeto>` (ou acrescente `cronologica`).

## Entregar

Informe o caminho de `selects.xml`, duração original versus selecionada, exclusões e falhas. Explique que o usuário importa o XML como nova sequência. Slow, FPS mistos, áudio e rotação precisam de conferência no Premiere. O filtro pode rejeitar intencionalmente planos escuros, desfocados ou com movimento expressivo; preserve os originais para recuperação.

A mudança de IDs nesta versão requer análise em pasta nova; não reutilize CSVs da versão antiga sem mapear os IDs. Para referência cena a cena, use a skill irmã `aftermovie`.
