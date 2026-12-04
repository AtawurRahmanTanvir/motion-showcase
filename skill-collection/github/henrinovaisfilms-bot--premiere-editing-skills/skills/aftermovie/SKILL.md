---
name: aftermovie
description: Detecta cortes de um vídeo de referência e gera uma timeline-guia XML separada para o Premiere, cena a cena, com marcadores e sugestões opcionais de takes da decupagem.
---

# Timeline-guia de aftermovie

Depende da pasta irmã `decupagem`. Não altere o projeto aberto no Premiere: entregue XML para importar como sequência nova. Preserve os brutos. Não prometa edição final, reconhecimento automático de narrativa ou reprodução de efeitos.

1. Use o formato já informado ou pergunte os campos faltantes de `decupagem/projeto.json`: largura/altura ou orientação/resolução e FPS. A referência deve ser um arquivo local fornecido ou autorizado pelo usuário. Se ele pedir somente o guia, não é necessário ter brutos.
2. Execute com o Python de `decupagem`: `scripts/molde.py <projeto> <referencia> cortes`. Os arquivos ficam em `decupagem/molde/<nome>_<hash>/` para separar referências homônimas.
3. Leia as folhas e revise `slots.csv`: `n,ini,fim,dur,tipo,slow,obs,feito`. `ini/fim` são segundos contínuos na referência; numere a partir de 1. Marque `slow` e `feito` com `sim` ou deixe vazio. Categorias precisam coincidir com `classificacao.csv`. Dissolves, flashes e whips exigem conferência; o detector pode perder ou inventar cortes. Rerodar cortes guarda uma cópia do CSV; anotações só são reaproveitadas quando os limites dos slots coincidem.
4. Execute `scripts/molde.py <projeto> <referencia> xml`. V1 contém a referência cortada; V2 fica disponível para montagem. Áudio existente permanece contínuo como guia. Não há áudio criado para referência silenciosa.
5. Opcionalmente, após a decupagem: `scripts/molde.py <projeto> <referencia> encaixar`. Gera sugestões na V2 somente em slots não feitos, da mesma categoria e com slow compatível. Sem candidato compatível, o slot fica vazio e o preview usa a referência. `encaixe.csv` é relatório, não controle manual da escolha.

Entregue XML, número/duração dos slots, preview quando gerado e slots vazios. Efeitos, transições e títulos não são reproduzidos. O áudio da referência é uma mixagem guia: não separe nem prometa separar SFX; use trilha licenciada para publicação. O preview é ilustrativo, em 29,97 fps, e não comprova a importação no Premiere. Confira slow, rotação, escala, áudio e FPS mistos antes de editar um evento real.
