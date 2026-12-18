// The terms and conditions at /terminos (docs/specs/legal-pages.md). Approved
// content, not free copy: it is the verbatim block of "Full text of the terms
// and conditions (reviewed)". The terms carry no version: their last-update line is
// published as is. Like the notice, they belong to no locality and name none.
import {
  PRIVACY_NOTICE_PATH,
  TERMS_PATH,
  type LegalDocument,
  type LegalPageMetadata,
} from "./document.ts";
import {
  DIRECTORY_EMAIL,
  DIRECTORY_WHATSAPP,
  PUBLICATION_DATE,
  RESPONSIBLE_NAME,
  RESPONSIBLE_ADDRESS,
} from "./placeholders.ts";

export const TERMS_PAGE: LegalPageMetadata & { path: typeof TERMS_PATH } = {
  path: TERMS_PATH,
  title: "Términos y condiciones",
  description:
    'Las reglas de enmirumbo: qué es el directorio, el deslinde entre vecinos y negocios, qué significa "Negocio verificado" y las reglas de moderación.',
};

export const TERMS: LegalDocument = {
  title: "Términos y condiciones",
  lastUpdated: PUBLICATION_DATE,
  introduction:
    "Estas son las reglas de enmirumbo, el directorio de negocios locales, para los negocios que se registran y para los vecinos que los buscan. Si registras tu negocio, las aceptas al marcar la casilla del formulario. Si solo consultas el directorio, son las reglas con las que funciona.",
  sections: [
    {
      heading: "Quién opera enmirumbo",
      blocks: [
        {
          kind: "paragraph",
          text: `enmirumbo lo opera ${RESPONSIBLE_NAME}, con domicilio en ${RESPONSIBLE_ADDRESS}. Para cualquier duda, queja o aclaración escríbenos al correo ${DIRECTORY_EMAIL} o por WhatsApp al ${DIRECTORY_WHATSAPP}.`,
        },
      ],
    },
    {
      heading: "Qué es enmirumbo",
      blocks: [
        {
          kind: "paragraph",
          text: "Es un directorio de negocios y servicios locales, organizado por municipio. Sirve para dos cosas: que un negocio publique su ficha gratis y que un vecino lo encuentre y le escriba por WhatsApp. Nada más.",
        },
        {
          kind: "paragraph",
          text: "No cobramos por registrarse, no vendemos nada, no cobramos comisiones y no hay cuentas ni contraseñas.",
        },
      ],
    },
    {
      heading: "Somos un intermediario informativo, no el negocio",
      blocks: [
        {
          kind: "paragraph",
          text: "enmirumbo solo muestra información. No prestamos los servicios ni vendemos los productos que aparecen en las fichas.",
        },
        {
          kind: "paragraph",
          text: "Cuando le escribes a un negocio por WhatsApp, sales de este sitio. Lo que pase después —el precio, el trabajo, la entrega, el pago, la garantía, los tiempos y cualquier problema— es un trato directo entre tú y ese negocio. enmirumbo no es parte de ese trato, no lo garantiza y no lo supervisa.",
        },
        {
          kind: "paragraph",
          text: "Por eso, hasta donde la ley lo permite, no respondemos por daños, pérdidas o desacuerdos que salgan de un servicio o una compra contratados con alguien que encontraste aquí. Sí respondemos por lo que nos toca a nosotros: lo que publicamos, lo que verificamos y cómo cuidamos tus datos. Nada de lo que dice aquí te quita los derechos que la ley te da como consumidor. Si algo sale mal, resuélvelo con el negocio; y avísanos, porque nos sirve para moderar el directorio.",
        },
      ],
    },
    {
      heading: "Qué verificamos y qué no",
      blocks: [
        {
          kind: "paragraph",
          text: 'Antes de publicar una ficha le escribimos o le llamamos al número registrado para confirmar dos cosas: que el negocio existe y que el número es de quien lo registró. Eso, y nada más que eso, es lo que significa el sello "Negocio verificado". No es una recomendación ni un certificado.',
        },
        {
          kind: "paragraph",
          text: "Lo que no verificamos: la calidad del trabajo, los precios, que el negocio tenga licencias, permisos o seguros, ni que lo que dice su ficha siga siendo cierto con el tiempo. Esa información la escribe cada negocio y es su responsabilidad que sea verdadera y esté al día.",
        },
        {
          kind: "paragraph",
          text: "Si un negocio cierra o cambia sus datos y no nos avisa, su ficha puede quedar desactualizada. Avísanos y la corregimos o la bajamos.",
        },
      ],
    },
    {
      heading: "Reglas para registrar un negocio",
      blocks: [
        {
          kind: "paragraph",
          text: "Para registrar un negocio debes ser mayor de edad y ser su dueño o tener su permiso. Lo que escribas debe ser cierto y poder comprobarse, y tu negocio debe contar con los permisos que su giro necesite.",
        },
        {
          kind: "paragraph",
          text: "Revisamos a mano cada registro antes de publicarlo. Rechazamos —o retiramos, si ya estaba publicada— cualquier ficha que caiga en esto:",
        },
        {
          kind: "list",
          items: [
            "Actividades ilegales, o que necesitan una licencia o un permiso que no se pueda demostrar: venta de medicamentos controlados, armas, préstamos informales y parecidos.",
            'Promesas de curar, de resultados garantizados o de "productos milagro" en fichas de salud, belleza o suplementos.',
            "Contenido ofensivo, discriminatorio o sexual.",
            "Fichas de negocios ajenos registradas por alguien sin autorización del negocio: solo lo registra su dueño o alguien con su permiso.",
            "Fotos que no cumplan las reglas de publicación del directorio.",
            "Datos falsos, un número de contacto que no es del negocio, o registrar la misma ficha varias veces.",
          ],
        },
        {
          kind: "paragraph",
          text: "Rechazar no es para siempre: te avisamos por WhatsApp con el motivo y puedes corregir y volver a enviar tu registro. Los datos de los registros rechazados se borran a los 90 días.",
        },
      ],
    },
    {
      heading: "Tu foto y tus textos",
      blocks: [
        {
          kind: "paragraph",
          text: "La foto y los textos de tu ficha siguen siendo tuyos. Al registrarte nos das permiso —una licencia gratuita y no exclusiva— para mostrarlos en el directorio, ajustar su tamaño y su formato, y usarlos para dar a conocer el directorio, mientras tu ficha esté publicada y por un máximo de cinco años, que se renuevan cada vez que actualizas tu ficha. A cambio publicamos tu ficha sin costo. El permiso se acaba cuando nos pides bajarla.",
        },
        {
          kind: "paragraph",
          text: "Nos confirmas que la foto y los textos son tuyos o tienes permiso para usarlos, que no copian la marca ni el trabajo de alguien más y que en la foto no salen personas que se puedan reconocer ni menores de edad. Si alguien reclama por lo que subiste, la responsabilidad es tuya.",
        },
      ],
    },
    {
      heading: "Podemos retirar una ficha",
      blocks: [
        {
          kind: "paragraph",
          text: "Nos reservamos el derecho de no publicar o de retirar cualquier ficha, o su sello, que rompa estas reglas o que ya no corresponda a un negocio real del municipio donde está publicada, o cuando una autoridad nos lo ordene. Y si el propio negocio nos pide que la bajemos, la bajamos de inmediato.",
        },
      ],
    },
    {
      heading: "Si ves algo raro",
      blocks: [
        {
          kind: "paragraph",
          text: `Si encuentras una ficha falsa, un negocio que ya cerró, a alguien que se hace pasar por otro o algo que rompe estas reglas, usa "Reportar este negocio" en la ficha o escríbenos al correo ${DIRECTORY_EMAIL} o por WhatsApp al ${DIRECTORY_WHATSAPP}. Lo revisamos y actuamos.`,
        },
      ],
    },
    {
      heading: "Si una ficha usa algo tuyo sin permiso",
      blocks: [
        {
          kind: "paragraph",
          text: `Si una ficha usa sin permiso una foto, un texto o un logotipo tuyo, escríbenos a ${DIRECTORY_EMAIL} con: la dirección de la ficha, qué es lo tuyo y por qué, tu nombre, tu domicilio y cómo contactarte, y la declaración, bajo protesta de decir verdad, de que lo que dices es cierto. Lo retiramos lo antes posible y le avisamos a quien lo subió, que puede contestar si cree que es un error. A quien repita esto le retiramos sus fichas.`,
        },
      ],
    },
    {
      heading: "Uso de la información del directorio",
      blocks: [
        {
          kind: "paragraph",
          text: "Los datos del directorio están para que los vecinos contacten a los negocios uno por uno. Copiarlos de forma masiva —a mano o con programas— para armar otra base de datos, revenderlos o mandar publicidad no está permitido. Los buscadores sí pueden indexar el directorio.",
        },
      ],
    },
    {
      heading: "Tus datos personales",
      blocks: [
        {
          kind: "paragraph",
          text: "Qué datos guardamos, para qué los usamos y qué queda público está explicado en el aviso de privacidad.",
        },
        { kind: "link", text: "Aviso de privacidad", href: PRIVACY_NOTICE_PATH },
      ],
    },
    {
      heading: "Cambios a estos términos",
      blocks: [
        {
          kind: "paragraph",
          text: "Si cambiamos estas reglas, publicamos la versión nueva en esta misma página y actualizamos la fecha de arriba. Si el cambio es importante y tienes un negocio registrado, te avisamos por WhatsApp al menos 15 días antes; si no estás de acuerdo, puedes pedirnos que bajemos tu ficha, sin costo. Los cambios no aplican hacia atrás.",
        },
      ],
    },
    {
      heading: "Ley aplicable",
      blocks: [
        {
          kind: "paragraph",
          text: "Estos términos se rigen por las leyes federales de México. Para cualquier controversia, las partes se someten a los tribunales competentes de Jojutla, Morelos, sin afectar los derechos que la Ley Federal de Protección al Consumidor da a los consumidores, incluida la posibilidad de acudir a la PROFECO.",
        },
      ],
    },
  ],
};
