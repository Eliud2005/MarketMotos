// src/app/privacidad/page.tsx
import Link from 'next/link';

export const metadata = {
  title: 'Aviso de Privacidad',
  description:
    'Aviso de Privacidad de MarketMotos conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
};

const LAST_UPDATE = '7 de diciembre de 2025';

export default function PrivacidadPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium hover:underline mb-4"
      >
        ← Volver al inicio
      </Link>

      <article className="prose prose-sm sm:prose-base max-w-none">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Aviso de Privacidad
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Última actualización: {LAST_UPDATE}
        </p>

        <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              1. Identidad y domicilio del responsable
            </h2>
            <p className="mb-2">
              <strong>DiamondCode</strong> (en adelante, &quot;el Responsable&quot;),
              con domicilio en Ocotlán de Morelos, Oaxaca, México, es responsable
              del tratamiento de los datos personales que recaba a través de la
              plataforma <strong>MarketMotos</strong> (en adelante, &quot;la
              Plataforma&quot;).
            </p>
            <p>
              Para cualquier asunto relacionado con la protección de datos
              personales, el Responsable pone a disposición del titular el
              siguiente correo electrónico:{' '}
              <a
                href="mailto:privacidad@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                privacidad@marketmotos.mx
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              2. Datos personales que recabamos
            </h2>
            <p className="mb-2">
              Para las finalidades señaladas en este Aviso de Privacidad, el
              Responsable podrá recabar los siguientes datos personales:
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>
                <strong>Datos de identificación:</strong> nombre completo, fecha
                de nacimiento (opcional), fotografía de perfil.
              </li>
              <li>
                <strong>Datos de contacto:</strong> correo electrónico, número
                telefónico, municipio de residencia.
              </li>
              <li>
                <strong>Datos de la cuenta:</strong> contraseña (almacenada
                cifrada), fecha de registro, aceptación de Términos y
                Condiciones.
              </li>
              <li>
                <strong>Datos de las motocicletas:</strong> marca, modelo, año,
                kilometraje, placa, número de identificación vehicular (NIV),
                fotografías, descripción.
              </li>
              <li>
                <strong>Datos de comunicación:</strong> mensajes intercambiados
                con otros usuarios a través de WhatsApp u otros medios (estos
                datos no son almacenados por el Responsable).
              </li>
            </ul>
            <p className="mb-2">
              El Responsable <strong>NO recaba ni almacena</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Documentos gubernamentales sensibles (INE, pasaporte, biometría).
              </li>
              <li>Datos financieros (cuentas bancarias, tarjetas de crédito).</li>
              <li>
                Datos personales sensibles que requieran consentimiento expreso
                por escrito, conforme al artículo 9 de la LFPDPPP.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              3. Finalidades del tratamiento
            </h2>
            <p className="mb-2">
              Los datos personales que recabamos son utilizados para las
              siguientes finalidades <strong>primarias</strong> (necesarias para
              el servicio):
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-3">
              <li>Crear y gestionar la cuenta del usuario.</li>
              <li>
                Permitir la publicación de motocicletas en el catálogo y el
                contacto entre compradores y vendedores.
              </li>
              <li>
                Verificar la autenticidad de la cuenta y prevenir fraudes.
              </li>
              <li>
                Mostrar la información del vendedor a los compradores
                interesados (nombre y teléfono de contacto).
              </li>
              <li>
                Facilitar el proceso de verificación técnica de motocicletas
                con talleres aliados.
              </li>
              <li>Cumplir con obligaciones legales aplicables.</li>
            </ul>
            <p className="mb-2">
              De manera adicional, los datos podrán ser utilizados para las
              siguientes finalidades <strong>secundarias</strong> (no necesarias
              para el servicio, pero que mejoran la experiencia):
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>Envío de notificaciones sobre nuevas motocicletas o talleres.</li>
              <li>Comunicaciones sobre actualizaciones de la Plataforma.</li>
              <li>Estadísticas internas y mejora del servicio.</li>
            </ul>
            <p>
              El titular puede manifestar su negativa al tratamiento de sus datos
              para las finalidades secundarias enviando un correo a{' '}
              <a
                href="mailto:privacidad@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                privacidad@marketmotos.mx
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              4. Transferencia de datos
            </h2>
            <p className="mb-2">
              El Responsable podrá transferir los datos personales a terceros en
              los siguientes supuestos:
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>
                <strong>Talleres aliados:</strong> cuando el usuario solicite
                una verificación técnica, se compartirá el nombre y contacto
                del usuario con el taller seleccionado.
              </li>
              <li>
                <strong>Proveedores de servicios:</strong> MongoDB Atlas
                (almacenamiento de datos), Cloudinary (almacenamiento de
                imágenes), Vercel (hosting). Estos proveedores actúan como
                encargados del tratamiento y están sujetos a obligaciones de
                confidencialidad.
              </li>
              <li>
                <strong>Autoridades:</strong> cuando sea requerido por ley o por
                resolución judicial.
              </li>
            </ul>
            <p>
              En todos los casos, la transferencia se realiza cumpliendo con los
              requisitos de los artículos 36 y 37 de la LFPDPPP.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              5. Medidas de seguridad
            </h2>
            <p>
              El Responsable implementa medidas de seguridad administrativas,
              técnicas y físicas para proteger los datos personales contra daño,
              pérdida, alteración, destrucción o uso no autorizado. Entre ellas:
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Cifrado de contraseñas con bcrypt (12 rondas).</li>
              <li>
                Sesiones protegidas con tokens JWT firmados y cookies
                httpOnly.
              </li>
              <li>Conexiones HTTPS en producción.</li>
              <li>
                Acceso restringido a la base de datos mediante autenticación y
                listas de IP autorizadas.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              6. Derechos ARCO
            </h2>
            <p className="mb-2">
              El titular de los datos personales tiene derecho a:
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>
                <strong>Acceso:</strong> conocer qué datos personales tenemos de
                él y las condiciones del tratamiento.
              </li>
              <li>
                <strong>Rectificación:</strong> solicitar la corrección de sus
                datos cuando sean inexactos o incompletos.
              </li>
              <li>
                <strong>Cancelación:</strong> solicitar la eliminación de sus
                datos cuando considere que no se requieren para las finalidades
                señaladas.
              </li>
              <li>
                <strong>Oposición:</strong> oponerse al tratamiento de sus datos
                para finalidades específicas.
              </li>
            </ul>
            <p className="mb-2">
              Para ejercer estos derechos, el titular deberá enviar una
              solicitud al correo{' '}
              <a
                href="mailto:privacidad@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                privacidad@marketmotos.mx
              </a>{' '}
              indicando:
            </p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>Nombre completo y correo electrónico de contacto.</li>
              <li>Documento que acredite su identidad (o representación legal).</li>
              <li>Descripción clara y precisa del derecho que desea ejercer.</li>
              <li>
                Cualquier elemento que facilite la localización de sus datos
                personales.
              </li>
            </ul>
            <p>
              El Responsable responderá en un plazo máximo de{' '}
              <strong>20 días hábiles</strong> contados desde la recepción de la
              solicitud, conforme al artículo 32 de la LFPDPPP.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              7. Revocación del consentimiento
            </h2>
            <p>
              El titular puede revocar el consentimiento que haya otorgado para
              el tratamiento de sus datos personales en cualquier momento,
              enviando una solicitud a{' '}
              <a
                href="mailto:privacidad@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                privacidad@marketmotos.mx
              </a>
              . La revocación no tendrá efectos retroactivos y podrá implicar la
              imposibilidad de continuar utilizando la Plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              8. Uso de cookies y tecnologías similares
            </h2>
            <p>
              La Plataforma utiliza cookies de sesión estrictamente necesarias
              para mantener la autenticación del usuario. No utilizamos cookies
              de rastreo publicitario ni compartimos información con redes
              publicitarias. El usuario puede deshabilitar las cookies en su
              navegador, aunque esto podría afectar el funcionamiento de la
              Plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              9. Cambios al Aviso de Privacidad
            </h2>
            <p>
              El Responsable se reserva el derecho de modificar este Aviso de
              Privacidad en cualquier momento. Las modificaciones serán
              notificadas a través de la Plataforma y entrarán en vigor a partir
              de su publicación. El uso continuado de la Plataforma implica la
              aceptación del Aviso de Privacidad vigente.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              10. Autoridad de protección de datos
            </h2>
            <p>
              Si el titular considera que sus derechos han sido vulnerados, puede
              acudir al Instituto Nacional de Transparencia, Acceso a la
              Información y Protección de Datos Personales (INAI) para presentar
              la denuncia correspondiente. Para más información, visite{' '}
              <a
                href="https://www.inai.org.mx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-600 hover:underline"
              >
                www.inai.org.mx
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              11. Consentimiento
            </h2>
            <p>
              Al registrarse y utilizar MarketMotos, el usuario otorga su
              consentimiento expreso para el tratamiento de sus datos personales
              conforme a los términos de este Aviso de Privacidad. La aceptación
              se registra al momento del registro mediante el checkbox
              correspondiente, con fecha y hora de aceptación.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              12. Contacto
            </h2>
            <p>
              Para cualquier duda o aclaración relacionada con este Aviso de
              Privacidad, el usuario puede escribir a{' '}
              <a
                href="mailto:privacidad@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                privacidad@marketmotos.mx
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}