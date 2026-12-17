# Site de barbearia com navalha 3D

[English](README.en.md) · **Português**

Site de vitrine para a **L&A Carvalho Studio**, barbearia no Centro de Porto Velho (RO). Uma navalha em 3D acompanha a rolagem: ela se abre, atravessa a tela e corta as palavras "PREÇO ALTO" antes de a tabela de preços aparecer.

**[Ver o site no ar](https://lacarvalhostudio.netlify.app)**

![Abertura do site, com o nome da barbearia e a navalha fechada em 3D](docs/abertura.jpg)

## Para que serve

Quem chega pelo Instagram quer saber três coisas: como é o corte, quanto custa e como marcar. A página responde nessa ordem e termina em uma conversa com a barbearia. Não há cadastro, e o horário é combinado direto com o studio.

## Como funciona

| Parte | O que faz |
|---|---|
| Abertura | Nome, nota no Google e botão de agendar. A navalha segue o mouse ou o dedo |
| Navalha | A lâmina sai do cabo conforme a página rola |
| Preços | A navalha corta "PREÇO ALTO" e a tabela surge, com um botão de agendar em cada serviço |
| Cortes | Fotos de trabalhos em duas fileiras, que ampliam ao toque |
| Avaliações | Nota e trechos de avaliações do Google |
| Endereço | Botão que abre a rota no Google Maps |

| A navalha aberta | Cortando o preço |
|---|---|
| ![Navalha aberta com a marca gravada na lâmina](docs/navalha-aberta.jpg) | ![Navalha atravessando as palavras PREÇO ALTO](docs/cortando-o-preco.jpg) |

![Tabela de preços com um botão de agendar por serviço](docs/tabela-de-precos.jpg)

<p>
  <img src="docs/celular-abertura.jpg" width="260" alt="Abertura no celular">
  <img src="docs/celular-precos.jpg" width="260" alt="Tabela de preços no celular">
</p>

## A navalha é só código

Não há arquivo de modelo 3D nem imagem de textura. Tudo é gerado no navegador com three.js:

- **Lâmina:** malha calculada ponto a ponto, com o perfil côncavo de uma navalha de verdade e o fio mais fino que o lombo.
- **Aço:** os riscos de polimento e a gravação são desenhados em um `canvas`, que vira mapa de cor e de rugosidade.
- **Reflexos:** painéis de luz ao redor da cena deslizam pelo metal quando a navalha gira.
- **Movimento:** a posição da rolagem define o ângulo da lâmina, então a animação vai e volta com o dedo.

A pasta [`demo/`](demo) traz essa peça isolada, com uma gravação genérica:

```bash
python -m http.server 8000 --directory demo
```

Depois, abra `http://localhost:8000`.

![Navalha da demonstração, aberta, com gravação genérica](docs/demo.jpg)

## Decisões

- **Uma página, sem banco de dados.** O site não tem login, formulário nem pagamento e não guarda dados de visitantes.
- **Sem animação para quem pede.** Com "reduzir movimento" ligado no aparelho, a navalha não abre nem balança sozinha.
- **Leve no celular.** A resolução do 3D tem um teto, e a navalha deixa de ser desenhada quando sai de cena.
- **Funciona sem 3D.** Se o navegador não tiver WebGL, o conteúdo e os botões continuam lá.

## Tecnologias

HTML, CSS, JavaScript, [three.js](https://threejs.org/), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) e Netlify.

## O que está neste repositório

A documentação, os prints e a demonstração da navalha. O código completo do site e as fotos dos clientes da barbearia não são publicados aqui.

## Autor e uso

Feito por **Lucas Gabriel** ([Prequelunsainted](https://github.com/Prequelunsainted)), estudante de Ciência da Computação.

O código da demonstração está aberto para leitura e estudo. Para uso comercial, fale comigo antes. O nome e a marca L&A Carvalho Studio pertencem à barbearia.
