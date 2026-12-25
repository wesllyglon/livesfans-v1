export default function PrivacidadePage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-2 border-b border-[#EAE7F1] pb-6">
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
          Política de Privacidade e LGPD
        </h1>
        <p className="text-sm text-[#777386]">
          Conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          1. Dados Coletados
        </h2>
        <p className="text-[#777386]">
          Coletamos nome, e-mail, data de nascimento para verificação de
          maioridade, registros de consentimento, sessões de acesso, histórico de
          prévias e transações financeiras processadas por Mercado Pago e
          Stripe. Nunca armazenamos números completos de cartão de crédito ou
          códigos CVV.
        </p>
      </section>

      <section
        id="cookies"
        className="space-y-3 text-sm leading-relaxed"
      >
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          2. Cookies e Sessões Seguras
        </h2>
        <p className="text-[#777386]">
          Utilizamos cookies estritamente necessários para manter sua sessão
          autenticada, proteger contra CSRF e aplicar controles de segurança do
          LivesFans Shield.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          3. Direitos do Titular (Exportação e Exclusão)
        </h2>
        <p className="text-[#777386]">
          Você pode solicitar a exportação dos seus dados ou a exclusão da conta
          diretamente nas configurações do perfil ou pelo canal
          privacidade@livesfans.com.
        </p>
      </section>
    </article>
  );
}
