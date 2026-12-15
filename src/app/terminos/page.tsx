// src/app/terminos/page.tsx
import Link from 'next/link';

export const metadata = {
  title: 'Términos y Condiciones',
  description:
    'Términos y Condiciones de uso de MarketMotos, plataforma de intermediación para la compraventa de motocicletas seminuevas en Ocotlán de Morelos, Oaxaca.',
};

const LAST_UPDATE = '7 de diciembre de 2025';

export default function TerminosPage() {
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
          Términos y Condiciones de uso
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Última actualización: {LAST_UPDATE}
        </p>

        <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              1. Aceptación de los términos
            </h2>
            <p>
              Al acceder, registrarse o utilizar MarketMotos (en adelante, &quot;la
              Plataforma&quot;), el usuario acepta de forma expresa e incondicional
              los presentes Términos y Condiciones. Si no está de acuerdo con
              ellos, debe abstenerse de utilizar la Plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              2. Naturaleza del servicio
            </h2>
            <p className="mb-2">
              MarketMotos es una plataforma tecnológica de intermediación que
              pone en contacto a personas interesadas en comprar y vender
              motocicletas seminuevas en Ocotlán de Morelos y municipios
              aledaños del estado de Oaxaca.
            </p>
            <p className="mb-2 font-medium">MarketMotos NO es:</p>
            <ul className="list-disc pl-5 space-y-1 mb-2">
              <li>Una agencia de vehículos ni un vendedor de motocicletas.</li>
              <li>Un taller mecánico ni un verificador técnico.</li>
              <li>
                Una institución financiera ni una pasarela de pagos. La
                Plataforma no retiene, transfiere ni procesa dinero.
              </li>
            </ul>
            <p>
              La compraventa se realiza directamente entre el vendedor y el
              comprador, quienes son los únicos responsables de la transacción,
              del pago, de la entrega y de la legalidad de la motocicleta.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              3. Rol de los talleres aliados
            </h2>
            <p className="mb-2">
              Los talleres aliados son terceros independientes que ofrecen sus
              servicios como Puntos de Encuentro Seguro y/o validadores
              técnicos. La &quot;Insignia de Verificación&quot; que muestra una
              motocicleta refleja que un taller realizó una revisión técnica
              bajo sus propios criterios.
            </p>
            <p>
              MarketMotos no responde por el resultado de dicha revisión, ni
              por el estado posterior de la motocicleta, ni por las
              obligaciones de los talleres. Cualquier reclamación relacionada
              con el servicio de verificación deberá dirigirse al taller
              correspondiente.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              4. Obligaciones del vendedor
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Ser el legítimo propietario de la motocicleta o estar
                debidamente autorizado para venderla.
              </li>
              <li>
                Proporcionar información veraz, completa y actualizada,
                incluyendo marca, modelo, año, kilometraje, número de
                identificación (NIV), placa y estado general.
              </li>
              <li>
                No publicar motocicletas con reporte de robo vigente, con
                documentos apócrifos o en situación irregular.
              </li>
              <li>
                Mantener la comunicación con los interesados por los canales
                indicados y retirar la publicación una vez vendida la unidad.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              5. Obligaciones del comprador
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Realizar su propia diligencia debida antes de concretar
                cualquier operación: revisar la motocicleta físicamente,
                verificar la documentación y, en su caso, solicitar la
                verificación técnica y legal correspondiente.
              </li>
              <li>
                No asumir que la &quot;Insignia de Verificación&quot; constituye
                una garantía legal o comercial sobre la motocicleta.
              </li>
              <li>
                Entender que el contacto por WhatsApp u otros medios ocurre
                fuera de la Plataforma y bajo su propio riesgo.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              6. Limitación de responsabilidad
            </h2>
            <p className="mb-2">
              En la máxima medida permitida por la ley, MarketMotos no será
              responsable por:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                La veracidad, calidad o legalidad de las publicaciones
                realizadas por los usuarios.
              </li>
              <li>
                Los vicios ocultos, defectos o condiciones reales de las
                motocicletas anunciadas.
              </li>
              <li>
                El incumplimiento de vendedores, compradores o talleres en sus
                respectivas obligaciones.
              </li>
              <li>
                Daños indirectos, lucro cesante o pérdidas derivadas del uso de
                la Plataforma.
              </li>
            </ul>
            <p className="mt-2">
              Nada en estos Términos limita derechos irrenunciables que la Ley
              Federal de Protección al Consumidor reconozca a los consumidores.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              7. Privacidad y datos personales
            </h2>
            <p>
              Los datos personales que el usuario proporcione serán tratados
              conforme al Aviso de Privacidad disponible en la Plataforma, de
              acuerdo con la Ley Federal de Protección de Datos Personales en
              Posesión de los Particulares.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              8. Propiedad intelectual
            </h2>
            <p>
              La marca, el software, el diseño y los elementos gráficos de
              MarketMotos son propiedad de DiamondCode o de sus licenciantes.
              El contenido publicado por los usuarios es responsabilidad de
              quien lo publica, quien otorga a MarketMotos una licencia no
              exclusiva para mostrarlo dentro de la Plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              9. Conductas prohibidas
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Suplantar la identidad de otra persona o proporcionar datos
                falsos.
              </li>
              <li>Publicar contenido ilícito, ofensivo o engañoso.</li>
              <li>
                Utilizar la Plataforma para actividades de fraude, lavado de
                dinero o cualquier delito.
              </li>
              <li>
                Extraer, copiar o reutilizar datos de la Plataforma sin
                autorización.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              10. Modificaciones
            </h2>
            <p>
              MarketMotos se reserva el derecho de modificar estos Términos en
              cualquier momento. Las modificaciones surtirán efecto a partir de
              su publicación en la Plataforma. El uso continuado del servicio
              implica la aceptación de los Términos vigentes.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              11. Legislación aplicable y jurisdicción
            </h2>
            <p>
              Estos Términos se rigen por las leyes de los Estados Unidos
              Mexicanos. Cualquier controversia relacionada con ellos se someterá
              a la jurisdicción de los tribunales competentes de Ocotlán de
              Morelos, Oaxaca, renunciando las partes a cualquier otro fuero
              que pudiera corresponderles por razón de sus domicilios presentes
              o futuros.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              12. Contacto
            </h2>
            <p>
              Para cualquier duda relacionada con estos Términos y Condiciones,
              el usuario puede escribir a{' '}
              <a
                href="mailto:contacto@marketmotos.mx"
                className="text-orange-600 hover:underline"
              >
                contacto@marketmotos.mx
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}