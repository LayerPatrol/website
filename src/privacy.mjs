// The privacy page. It is published only when every value in site.json "privacy" is filled in; until then it is built in preview/.
// h = section title; p = paragraphs. f() marks a value that may still be missing.
export default {
  pt: {
    path: 'privacidade', title: 'Privacidade', updated: 'Atualizado a 27 de dezembro de 2026', back: 'Voltar à loja',
    missing: { name: 'NOME DO RESPONSÁVEL', email: 'EMAIL DE CONTACTO', usageRetention: 'PRAZO DOS DADOS DE UTILIZAÇÃO', orderRetention: 'PRAZO DOS DADOS DE ENCOMENDA' },
    sections: f => [
      ['Quem é responsável', [`A loja Layer Patrol é gerida por ${f('name')}. Para qualquer questão sobre os teus dados, escreve para ${f('email')}.`]],
      ['Quando fazes uma encomenda', [
        'O formulário não envia nada para o site. Prepara um email, que só segue se o enviares na tua aplicação de email.',
        'Se o enviares, recebemos o teu endereço de email, o nome, o código postal e a localidade, o que encomendaste e as notas que escreveres. Usamos esses dados para responder, combinar o pagamento e entregar a encomenda. São necessários para tratar do teu pedido.',
        `Guardamos os dados da encomenda durante ${f('orderRetention')}. Os dados que constam de faturas são guardados pelo prazo que a lei fiscal exigir.`]],
      ['Quando aceitas que a utilização seja medida', [
        'Só acontece se carregares em «Aceitar». Recebemos as páginas vistas, os tempos de carregamento, os erros, os elementos em que carregas, as patrulhas e quantidades escolhidas, o tipo de browser e de dispositivo e o endereço IP. O que escreves nos campos de nome, localidade e notas não é medido.',
        'Usamos estes dados para perceber que patrulhas interessam e para corrigir problemas. Não os usamos para publicidade.',
        `Quem trata estes dados por nós é a Splunk, uma empresa do grupo Cisco, através do serviço Splunk Observability Cloud. São guardados durante ${f('usageRetention')}.`,
        'Podes mudar de ideias quando quiseres, em «Opções de privacidade», no fundo de cada página. A medição para e o cookie é apagado.']],
      ['O que fica no teu browser', [
        'A tua escolha, aceitar ou recusar, para não voltarmos a perguntar. Fica até limpares os dados do site.',
        'Só se aceitares: o cookie _splunk_rum_sid, que junta os passos de uma mesma visita e expira pouco depois de deixares de usar o site, e um identificador do separador (browser_instance_id), apagado quando o fechas.']],
      ['Alojamento do site', ['O site está alojado no GitHub Pages. O GitHub regista o endereço IP de quem o visita, por razões de segurança, mesmo que recuses a medição. Nós não temos acesso a esses registos.']],
      ['Se tens menos de 13 anos', ['Pede a um dos teus pais ou a quem é responsável por ti para fazer a encomenda e para escolher as opções de privacidade.']],
      ['Os teus direitos', [
        `Podes pedir para ver, corrigir, apagar ou receber os teus dados, limitar o seu uso ou opor-te a ele. Escreve para ${f('email')}.`,
        'Se achares que não tratámos bem os teus dados, podes apresentar queixa à Comissão Nacional de Proteção de Dados, em www.cnpd.pt.']],
    ],
  },
  en: {
    path: 'privacy', title: 'Privacy', updated: 'Updated 27 December 2026', back: 'Back to the shop',
    missing: { name: 'NAME OF THE PERSON OR BUSINESS', email: 'CONTACT EMAIL', usageRetention: 'HOW LONG USAGE DATA IS KEPT', orderRetention: 'HOW LONG ORDER DATA IS KEPT' },
    sections: f => [
      ['Who is responsible', [`The Layer Patrol shop is run by ${f('name')}. For any question about your data, write to ${f('email')}.`]],
      ['When you place an order', [
        'The form sends nothing to the site. It prepares an email, which only goes out if you send it from your email app.',
        'If you send it, we receive your email address, name, postcode and town, what you ordered and any notes you write. We use this to reply, arrange payment and deliver your order. We need it to handle your request.',
        `We keep order details for ${f('orderRetention')}. Details that appear on invoices are kept for as long as tax law requires.`]],
      ['When you agree to usage being measured', [
        'This only happens if you press “Accept”. We receive the pages viewed, loading times, errors, the elements you click, the patrols and quantities chosen, your browser and device type, and your IP address. What you type in the name, town and notes fields is not measured.',
        'We use this to see which patrols people like and to fix problems. We do not use it for advertising.',
        `Splunk, a Cisco company, handles this data for us through its Splunk Observability Cloud service. It is kept for ${f('usageRetention')}.`,
        'You can change your mind at any time under “Privacy choices” at the bottom of every page. Measuring stops and the cookie is deleted.']],
      ['What is stored in your browser', [
        'Your choice, accept or decline, so that we don’t ask again. It stays until you clear the site’s data.',
        'Only if you accept: the cookie _splunk_rum_sid, which links the steps of one visit and expires shortly after you stop using the site, and a tab identifier (browser_instance_id), deleted when you close the tab.']],
      ['Where the site is hosted', ['The site is hosted on GitHub Pages. GitHub logs visitors’ IP addresses for security, even if you decline measuring. We have no access to those logs.']],
      ['If you are under 13', ['Ask a parent or guardian to place the order and to make the privacy choices.']],
      ['Your rights', [
        `You can ask to see, correct, delete or receive your data, or to limit or object to its use. Write to ${f('email')}.`,
        'If you think we have not handled your data properly, you can complain to the Portuguese data protection authority (CNPD) at www.cnpd.pt, or to the authority in your own country.']],
    ],
  },
};
